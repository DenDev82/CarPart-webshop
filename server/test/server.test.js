// Tests the server without MongoDB or the real API:
// the database models are replaced by small in-memory versions, and a fake catalog API runs locally.
// Run: npm test   (needs Node 22 or newer)
import { test, mock, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

// ---------- fake catalog API ----------
const hits = {}; // path -> number of calls
let failApi = false;
const api = http.createServer((req, res) => {
  const p = req.url.split('?')[0];
  hits[p] = (hits[p] || 0) + 1;
  const send = (body, delay = 0) =>
    setTimeout(() => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); }, delay);
  if (failApi) { res.writeHead(500); return res.end('down'); }
  if (p === '/manufacturers/list/type-id/1') return send({ manufacturers: [{ manufacturerId: 1, manufacturerName: 'VW' }] });
  if (p.startsWith('/models/list')) return send({ totalPages: 1, models: [{ modelId: 11, modelName: 'GOLF V' }, { modelId: 12, modelName: 'GOLF VI' }] });
  if (p.includes('list-vehicles-types/12')) return send({ totalPages: 1, modelTypes: [{ vehicleId: 501, typeEngineName: '2.0 TDI' }] }, 150);
  if (p.includes('list-vehicles-types/')) return send({ totalPages: 1, modelTypes: [{ vehicleId: 500, typeEngineName: '1.9 TDI' }] });
  if (p.includes('products-groups-variant-3')) return send({ categories: { 100: { text: 'Filteri', children: [] } } });
  res.writeHead(404); res.end();
});

// ---------- in-memory database ----------
const store = new Map();
const usage = { calls: 0 };
const matches = (doc, q) =>
  Object.entries(q).every(([k, cond]) => {
    if (k === 'key') return cond.$regex ? new RegExp(cond.$regex).test(doc.key) : doc.key === cond;
    const [, list, prop] = k.split('.');
    const arr = doc.data?.[list];
    return Array.isArray(arr) && arr.some(x => cond.$in.includes(x[prop]));
  });
const CacheEntry = {
  findOne: q => ({ lean: async () => structuredClone(store.get(q.key) ?? null) }),
  findOneAndUpdate: async (q, u) => { store.set(q.key, { key: q.key, ...u }); },
  exists: async q => ([...store.values()].some(d => matches(d, q)) ? { _id: 1 } : null),
};
const ApiUsage = {
  findOne: () => ({ lean: async () => ({ ...usage }) }),
  findOneAndUpdate: async (q, u) => { usage.calls += u.$inc.calls; return { ...usage }; },
  updateOne: async (q, u) => { usage.calls += u.$inc.calls; },
};
let lastFind = null;
let deletedId = null;
const Part = {
  find: f => { lastFind = f; return { sort: () => ({ limit: () => ({ lean: async () => [] }) }) }; },
  findByIdAndDelete: async id => { deletedId = id; return { _id: id }; },
  aggregate: async () => [],
};

let lastTireFind = null;
const Tire = {
  find: f => { lastTireFind = f; return { sort: () => ({ limit: () => ({ lean: async () => [] }) }) }; },
  aggregate: async () => [{ _id: { width: 205, profile: 55, rim: 16 }, count: 3, inStock: 2 }, { _id: { width: null }, count: 1, inStock: 0 }],
};

let base;
let server;
before(async () => {
  await new Promise(r => api.listen(0, r));
  Object.assign(process.env, {
    API_BASE_URL: `http://127.0.0.1:${api.address().port}`,
    API_KEY: 'test',
    API_KEY_HEADER: 'X-Api-Key',
    RAPIDAPI_DAILY_LIMIT: '50',
    LIVE_CALLS_PER_IP_HOUR: '12',
    ADMIN_KEY: 'secret',
  });
  const at = p => new URL(p, import.meta.url).href;
  mock.module(at('../models/CacheEntry.js'), { namedExports: { CacheEntry } });
  mock.module(at('../models/ApiUsage.js'), { namedExports: { ApiUsage } });
  mock.module(at('../models/Part.js'), {
    namedExports: { Part, norm: s => String(s ?? '').toLowerCase().replace(/[\s\-_./]/g, '') },
  });
  mock.module(at('../models/Tire.js'), { namedExports: { Tire } });
  const { app } = await import('../app.js');
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server?.close(); api.close(); });

const get = (path, headers) => fetch(base + path, { headers });
const del = (path, headers) => fetch(base + path, { method: 'DELETE', headers });
const apiHits = () => Object.values(hits).reduce((a, b) => a + b, 0);

test('answers are cached: the second request costs nothing', async () => {
  assert.equal((await get('/api/catalog/manufacturers')).status, 200);
  const n = apiHits();
  assert.equal((await get('/api/catalog/manufacturers')).status, 200);
  assert.equal(apiHits(), n);
});

test('made-up ids are refused before any API call', async () => {
  const n = apiHits();
  assert.equal((await get('/api/catalog/models?manufacturerId=999')).status, 404);
  assert.equal((await get('/api/catalog/engines?modelId=777')).status, 404);
  assert.equal((await get('/api/catalog/categories?vehicleId=888')).status, 404);
  assert.equal(apiHits(), n);
});

test('known ids work, one level after the other', async () => {
  assert.equal((await get('/api/catalog/models?manufacturerId=1')).status, 200);
  const engines = await get('/api/catalog/engines?modelId=11');
  assert.equal(engines.status, 200);
  assert.equal((await engines.json())[0].id, 500);
  assert.equal((await get('/api/catalog/categories?vehicleId=500')).status, 200);
});

test('bad id format is refused', async () => {
  assert.equal((await get('/api/catalog/engines?modelId=1;drop')).status, 400);
  assert.equal((await get('/api/catalog/engines?modelId[$ne]=1')).status, 400);
});

test('the same request at the same moment goes to the API only once', async () => {
  const [a, b] = await Promise.all([get('/api/catalog/engines?modelId=12'), get('/api/catalog/engines?modelId=12')]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(Object.entries(hits).filter(([p]) => p.includes('list-vehicles-types/12')).length, 1);
  assert.equal(hits[Object.keys(hits).find(p => p.includes('list-vehicles-types/12'))], 1);
});

test('when the API is down, an old cached copy is shown instead of an error', async () => {
  const key = Object.keys(Object.fromEntries(store)).find(k => k.includes('products-groups-variant-3/500'));
  store.get(key).fetchedAt = new Date(Date.now() - 400 * 86400000); // a year old
  failApi = true;
  const r = await get('/api/catalog/categories?vehicleId=500');
  failApi = false;
  assert.equal(r.status, 200);
  assert.equal((await r.json())[0].text, 'Filteri');
});

test('the daily API budget is never exceeded', async () => {
  usage.calls = 50;
  store.set('/models/list/more', { key: '/models/list/more', fetchedAt: new Date(), data: { models: [{ modelId: 31 }] } });
  const before = apiHits();
  const r = await get('/api/catalog/engines?modelId=31');
  assert.equal(r.status, 503); // "catalog unavailable", not the per-visitor 429
  assert.equal(usage.calls, 50); // nothing was spent
  assert.equal(apiHits(), before); // the API was not called
  usage.calls = 0;
});

test('one visitor cannot use up the API: per-IP limit, cached pages still work', async () => {
  // models list for make 1 is cached; ask for engines of a new (but known) model repeatedly
  const ids = [];
  store.set('/models/list/extra', { key: '/models/list/extra', fetchedAt: new Date(), data: { models: Array.from({ length: 14 }, (_, i) => ({ modelId: 41 + i })) } });
  for (const id of Array.from({ length: 14 }, (_, i) => 41 + i)) ids.push((await get(`/api/catalog/engines?modelId=${id}`)).status);
  assert.ok(ids.includes(429), 'expected a 429 after the hourly limit: ' + ids);
  assert.equal(ids.at(-1), 429);
  assert.equal((await get('/api/catalog/engines?modelId=11')).status, 200); // cached: still fine
});

test('parts search ignores tricks and very long text', async () => {
  await get('/api/parts?make[$ne]=x&q=' + 'a'.repeat(500));
  assert.equal(lastFind.fits, undefined);
  assert.equal(lastFind.searchKey.source.length, 50);
});

test('parts by OEM: normalized, whole numbers only, bad input ignored', async () => {
  const r = await fetch(base + '/api/parts/by-oem', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ numbers: ['1K0 698-151', 'x', { $ne: 1 }, 42] }),
  });
  assert.equal(r.status, 200);
  const re = lastFind.searchKey;
  assert.ok(re.test('hu7008z|mann|filter|1k0698151'));
  assert.ok(re.test('1k0698151|bosch'));
  assert.ok(!re.test('mann|1k0698151a'), 'must not match a longer number');
  assert.ok(!re.test('mann|x'), 'too-short numbers are ignored');
});

test('parts by OEM: empty list returns nothing without a query', async () => {
  lastFind = null;
  const r = await fetch(base + '/api/parts/by-oem', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  assert.deepEqual(await r.json(), []);
  assert.equal(lastFind, null);
});

test('admin: key required, delete uses the id correctly', async () => {
  const id = '665f1c2b9a1e4b0012345678';
  assert.equal((await del('/api/admin/parts/' + id)).status, 401);
  assert.equal((await del('/api/admin/parts/' + id, { 'x-admin-key': 'wrong' })).status, 401);
  assert.equal((await del('/api/admin/parts/not-an-id', { 'x-admin-key': 'secret' })).status, 400);
  assert.equal((await del('/api/admin/parts/' + id, { 'x-admin-key': 'secret' })).status, 200);
  assert.equal(deletedId, id);
});

test('tires: size filter from the address, junk ignored', async () => {
  assert.equal((await get('/api/tires?w=205&p=55&r=16')).status, 200);
  assert.deepEqual(lastTireFind, { width: 205, profile: 55, rim: 16 });
  await get('/api/tires?w[$ne]=1&p=abc&r=99');
  assert.deepEqual(lastTireFind, {});
  const sizes = await (await get('/api/tires/sizes')).json();
  assert.deepEqual(sizes, [{ width: 205, profile: 55, rim: 16, count: 3, inStock: 2 }]);
});

test('unknown API paths give 404', async () => {
  assert.equal((await get('/api/nothing-here')).status, 404);
});
