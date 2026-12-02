// Accounts, cart, orders and the admin panel, with a small in-memory database.
import { test, mock, before, after } from 'node:test';
import assert from 'node:assert/strict';

// ---------- in-memory collections ----------
let n = 0;
const newId = () => (++n).toString(16).padStart(24, 'a');
const get = (doc, path) => path.split('.').reduce((v, k) => (Array.isArray(v) ? v.map(x => x?.[k]).flat() : v?.[k]), doc);
const match = (doc, f) =>
  Object.entries(f).every(([k, c]) => {
    if (k === '$or') return c.some(sub => match(doc, sub));
    const v = get(doc, k);
    const vals = Array.isArray(v) ? v : [v];
    if (c instanceof RegExp) return vals.some(x => c.test(x));
    if (c && typeof c === 'object' && c.$in) return vals.some(x => c.$in.map(String).includes(String(x)));
    return vals.some(x => String(x) === String(c));
  });
const query = rows => {
  const q = {
    sort: () => q,
    limit: () => q,
    lean: async () => structuredClone(rows),
    then: (ok, bad) => Promise.resolve(rows).then(ok, bad),
  };
  return q;
};
function collection(name, { unique = [], onSave } = {}) {
  const rows = [];
  class Doc {
    constructor(data) { Object.assign(this, { _id: newId(), ...data }); }
    async save() {
      onSave?.(this);
      for (const u of unique) if (rows.some(r => r._id !== this._id && r[u] === this[u])) throw Object.assign(new Error('dup'), { code: 11000 });
      const i = rows.findIndex(r => r._id === this._id);
      const plain = { ...this, updatedAt: new Date() };
      if (i >= 0) rows[i] = plain; else rows.push({ ...plain, createdAt: new Date() });
      return this;
    }
    toJSON() { return { ...this }; }
  }
  const wrap = r => (r ? Object.assign(new Doc({}), r) : null);
  Object.assign(Doc, {
    rows,
    find: f => query(rows.filter(r => match(r, f || {}))),
    findOne: f => { const r = rows.find(x => match(x, f)); const q = query(r ?? null); q.then = (ok, bad) => Promise.resolve(wrap(r)).then(ok, bad); q.lean = async () => structuredClone(r ?? null); return q; },
    findById: id => Doc.findOne({ _id: id }),
    create: async data => new Doc(data).save(),
    findByIdAndUpdate: (id, u) => { const r = rows.find(x => x._id === String(id)); if (r) Object.assign(r, u.$set); return query(r ?? null); },
    findOneAndUpdate: async (f, u) => { const r = rows.find(x => match(x, f)); if (r) Object.assign(r, u.$set); return r; },
    findByIdAndDelete: async id => { const i = rows.findIndex(x => x._id === String(id)); return i >= 0 ? rows.splice(i, 1)[0] : null; },
    aggregate: async () => [],
  });
  return Doc;
}
const norm = s => String(s ?? '').toLowerCase().replace(/[\s\-_./]/g, '');
const Part = collection('parts', { unique: ['partNo'], onSave: d => { d.searchKey = [d.partNo, d.brand, d.name, ...(d.oem || [])].map(norm).join('|'); } });
const Tire = collection('tires');
const User = collection('users', { unique: ['email'] });
const Order = collection('orders', { unique: ['number'] });

let base, server;
let adminB, kupacB; // logged-in browsers shared by the tests
before(async () => {
  Object.assign(process.env, { SESSION_SECRET: 'test-secret', ADMIN_KEY: '' });
  const at = p => new URL(p, import.meta.url).href;
  mock.module(at('../models/Part.js'), { namedExports: { Part, norm } });
  mock.module(at('../models/Tire.js'), { namedExports: { Tire } });
  mock.module(at('../models/User.js'), { namedExports: { User } });
  mock.module(at('../models/Order.js'), { namedExports: { Order, ORDER_STATUSES: ['nova', 'potvrdjena', 'poslana', 'zavrsena', 'otkazana'] } });
  mock.module(at('../models/CacheEntry.js'), { namedExports: { CacheEntry: {} } });
  mock.module(at('../models/ApiUsage.js'), { namedExports: { ApiUsage: {} } });
  const { app } = await import('../app.js');
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server?.close());

// a tiny browser: keeps the login cookie
const browser = () => {
  let cookie = '';
  const call = async (method, path, body) => {
    const r = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = r.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0];
    let data = null;
    try { data = await r.json(); } catch { /* empty */ }
    return { status: r.status, data };
  };
  return { call, setCookie: c => { cookie = c; }, get cookie() { return cookie; } };
};

test('register, see yourself, log out, log in', async () => {
  const b = browser();
  let r = await b.call('POST', '/api/auth/register', { email: 'Kupac@Test.ba', password: 'lozinka123', name: 'Kupac' });
  assert.equal(r.status, 201);
  assert.equal(r.data.email, 'kupac@test.ba');
  assert.equal(r.data.role, 'kupac');
  assert.equal(r.data.passHash, undefined);
  assert.equal((await b.call('GET', '/api/auth/me')).data.email, 'kupac@test.ba');
  assert.equal((await b.call('POST', '/api/auth/register', { email: 'kupac@test.ba', password: 'lozinka123' })).status, 409);
  await b.call('POST', '/api/auth/logout');
  assert.equal((await b.call('GET', '/api/auth/me')).data, null);
  assert.equal((await b.call('POST', '/api/auth/login', { email: 'kupac@test.ba', password: 'pogresna1' })).status, 401);
  assert.equal((await b.call('POST', '/api/auth/login', { email: 'kupac@test.ba', password: 'lozinka123' })).status, 200);
  assert.equal(User.rows[0].passHash.includes('lozinka123'), false);
});

test('a forged or edited login cookie is ignored', async () => {
  const b = browser();
  await b.call('POST', '/api/auth/register', { email: 'drugi@test.ba', password: 'lozinka123' });
  const [name, value] = b.cookie.split('=');
  const [id, exp, sig] = decodeURIComponent(value).split('.');
  b.setCookie(`${name}=${User.rows[0]._id}.${exp}.${sig}`); // someone else's id, old signature
  assert.equal((await b.call('GET', '/api/auth/me')).data, null);
  b.setCookie(`${name}=${id}.${Date.now() + 9e12}.${sig}`); // longer expiry
  assert.equal((await b.call('GET', '/api/auth/me')).data, null);
});

test('customers cannot use the admin panel; the admin can add, change and delete parts', async () => {
  const kupac = browser();
  await kupac.call('POST', '/api/auth/register', { email: 'k3@test.ba', password: 'lozinka123' });
  kupacB = kupac;
  assert.equal((await kupac.call('POST', '/api/admin/parts', { name: 'X' })).status, 403);
  assert.equal((await browser().call('GET', '/api/admin/parts')).status, 401);
  // registering can never make an admin
  const sneaky = browser();
  const r = await sneaky.call('POST', '/api/auth/register', { email: 'k4@test.ba', password: 'lozinka123', role: 'admin' });
  assert.equal(r.data.role, 'kupac');

  const admin = browser();
  await admin.call('POST', '/api/auth/register', { email: 'admin@test.ba', password: 'lozinka123' });
  User.rows.find(u => u.email === 'admin@test.ba').role = 'admin'; // what npm run make-admin does
  adminB = admin;
  let p = await admin.call('POST', '/api/admin/parts', {
    name: 'Kočione pločice', brand: 'Bosch', group: 'kocnice', category: 'Kočnice', price: '45.5', inStock: true,
    oem: '1K0698151, 5K0 698 151', fits: [{ make: 'VW', model: 'Golf V', engine: '1.9 TDI', vehicleId: '500', modelId: '11', manufacturerId: '1' }],
  });
  assert.equal(p.status, 201);
  assert.match(p.data.partNo, /^AMS-/);
  assert.equal(p.data.price, 45.5);
  assert.equal(p.data.stock, 1);
  assert.deepEqual(p.data.oem, ['1K0698151', '5K0 698 151']);
  const id = p.data._id;

  // shows on the vehicle page of that car only
  assert.equal((await browser().call('GET', '/api/parts/by-vehicle?vehicleId=500')).data.length, 1);
  assert.equal((await browser().call('GET', '/api/parts/by-vehicle?vehicleId=501')).data.length, 0);

  p = await admin.call('PUT', '/api/admin/parts/' + id, { price: 39, inStock: false });
  assert.equal(p.data.price, 39);
  assert.equal(p.data.stock, 0);
  assert.equal(p.data.brand, 'Bosch'); // untouched fields stay
  assert.equal((await admin.call('GET', '/api/admin/parts?q=1k0698151')).data.length, 1);
  assert.equal((await admin.call('DELETE', '/api/admin/parts/' + id)).status, 200);
  assert.equal(Part.rows.length, 0);
});

test('the admin adds, changes, finds and deletes tires; customers cannot', async () => {
  const admin = adminB;
  assert.equal((await admin.call('POST', '/api/admin/tires', { brand: 'Sava', width: 205 })).status, 400);
  const r = await admin.call('POST', '/api/admin/tires', {
    brand: 'Sava', model: 'Eskimo HP2', width: '205', profile: '55', rim: '16', season: 'zimske', load: '91', speed: 'h', price: '129,5', inStock: true,
  });
  assert.equal(r.status, 201);
  assert.match(r.data.code, /^G-/);
  assert.equal(r.data.width, 205);
  assert.equal(r.data.speed, 'H');
  assert.equal(r.data.stock, 1);
  const id = r.data._id;
  assert.equal((await admin.call('GET', '/api/admin/tires?q=205/55 16')).data.length, 1);
  assert.equal((await admin.call('GET', '/api/admin/tires?q=eskimo')).data.length, 1);
  assert.equal((await admin.call('GET', '/api/admin/tires?q=195/65')).data.length, 0);
  const u = await admin.call('PUT', '/api/admin/tires/' + id, { price: 119, inStock: false });
  assert.equal(u.data.price, 119);
  assert.equal(u.data.stock, 0);
  assert.equal(u.data.model, 'Eskimo HP2');
  assert.equal((await admin.call('PUT', '/api/admin/tires/' + id, { rim: 99 })).status, 400);

  const kupac = kupacB;
  assert.equal((await kupac.call('POST', '/api/admin/tires', { brand: 'X', width: 205, profile: 55, rim: 16 })).status, 403);
  assert.equal((await kupac.call('DELETE', '/api/admin/tires/' + id)).status, 403);
  assert.equal((await admin.call('DELETE', '/api/admin/tires/' + id)).status, 200);
  assert.equal(Tire.rows.length, 0);
});

test('cart prices come from the database; orders are saved with them', async () => {
  const part = await Part.create({ partNo: 'HU 7008 z', name: 'Filter ulja', brand: 'Mann', price: 15, stock: 3 });
  const noPrice = await Part.create({ partNo: 'X-1', name: 'Dio bez cijene', price: 0 });
  const tire = await Tire.create({ code: 'T1', brand: 'Sava', model: 'Intensa', width: 205, profile: 55, rim: 16, price: 100, stock: 4 });
  const items = [
    { kind: 'part', id: part._id, qty: 2, price: 0.01 }, // the browser's price is ignored
    { kind: 'tire', id: tire._id, qty: 4 },
    { kind: 'part', id: noPrice._id, qty: 1 },
    { kind: 'part', id: { $ne: 1 }, qty: 1 },
  ];
  const quote = await browser().call('POST', '/api/cart/quote', { items });
  assert.equal(quote.data.total, 430);
  assert.equal(quote.data.lines.length, 2);
  assert.deepEqual(quote.data.missing, [String(noPrice._id)]);

  const b = browser();
  const reg = await b.call('POST', '/api/auth/register', { email: 'kupuje@test.ba', password: 'lozinka123' });
  assert.equal(reg.status, 201);
  const customer = { name: 'Amer', phone: '061 123 456', address: 'Titova 1', city: 'Sarajevo' };
  const ok = items.slice(0, 2);
  assert.equal((await b.call('POST', '/api/orders', { items: ok, total: 430, customer: { ...customer, phone: 'abc' } })).status, 400);
  // the price changed after the cart was shown -> 409 with the new cart
  const changed = await b.call('POST', '/api/orders', { items: ok, total: 400, customer });
  assert.equal(changed.status, 409);
  assert.equal(changed.data.total, 430);
  const r = await b.call('POST', '/api/orders', { items: ok, total: 430, customer });
  assert.equal(r.status, 201);
  assert.match(r.data.number, /^AMS-\d{6}-\d{4}$/);
  assert.equal(Order.rows[0].total, 430);
  assert.equal(Order.rows[0].payment, 'pouzece');
  assert.equal((await b.call('GET', '/api/auth/orders')).data.length, 1);
  assert.equal((await browser().call('GET', '/api/auth/orders')).status, 401);
  assert.equal((await browser().call('POST', '/api/orders', { items: [], customer })).status, 400);
});

test('the admin sees orders and changes their status', async () => {
  const admin = adminB;
  const list = await admin.call('GET', '/api/admin/orders');
  assert.equal(list.data.length, 1);
  const id = list.data[0]._id;
  assert.equal((await admin.call('PATCH', '/api/admin/orders/' + id, { status: 'izmisljen' })).status, 400);
  assert.equal((await admin.call('PATCH', '/api/admin/orders/' + id, { status: 'poslana' })).data.status, 'poslana');
});

test('an error inside a route answers 500 and the server keeps running', async () => {
  const original = Part.find;
  Part.find = () => { throw new Error('database down'); };
  const r = await browser().call('GET', '/api/parts?q=x');
  Part.find = original;
  assert.equal(r.status, 500);
  assert.equal((await browser().call('GET', '/api/auth/me')).status, 200);
});
