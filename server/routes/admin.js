// Admin panel API: parts (add, change, delete) and orders. Only for the admin account.
import mongoose from 'mongoose';
import { safeRouter } from '../services/safeRouter.js';
import { Part } from '../models/Part.js';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Tire } from '../models/Tire.js';
import { requireAdmin } from '../services/auth.js';
import { text } from '../services/text.js';
import crypto from 'crypto';

const router = safeRouter();
router.use(requireAdmin);

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const list = v =>
  (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,;\n]/) : [])
    .map(x => text(String(x), 40))
    .filter(Boolean)
    .slice(0, 50);
const id = v => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\D/g, '').slice(0, 12) : '');

// the fields the admin form can set, cleaned
function fields(b) {
  const out = {};
  if (b.name !== undefined) out.name = text(b.name, 120);
  if (b.brand !== undefined) out.brand = text(b.brand, 60);
  if (b.category !== undefined) out.category = text(b.category, 40);
  if (b.group !== undefined) out.group = text(b.group, 40);
  if (b.img !== undefined) out.img = text(b.img, 500);
  if (b.price !== undefined) out.price = Math.max(0, Math.round(Number(b.price) * 100) / 100 || 0);
  // the form sends inStock true/false; scripts may still send a stock number
  if (b.inStock !== undefined) out.stock = b.inStock === true ? 1 : 0;
  else if (b.stock !== undefined) out.stock = Math.max(0, Math.floor(Number(b.stock)) || 0);
  if (b.oem !== undefined) out.oem = list(b.oem);
  if (b.cross !== undefined) out.cross = list(b.cross);
  if (b.fits !== undefined) {
    out.fits = (Array.isArray(b.fits) ? b.fits : []).slice(0, 50).map(f => ({
      make: text(f?.make, 60),
      model: text(f?.model, 80),
      engine: text(f?.engine, 80),
      manufacturerId: id(f?.manufacturerId),
      modelId: id(f?.modelId),
      vehicleId: id(f?.vehicleId),
    }));
  }
  return out;
}

// list / search parts (newest first)
router.get('/parts', async (req, res) => {
  const q = text(req.query.q, 50).toLowerCase().replace(/[\s\-_./]/g, '');
  const filter = q ? { searchKey: new RegExp(escapeRegex(q)) } : {};
  res.json(await Part.find(filter).sort({ updatedAt: -1 }).limit(200).lean());
});

// add a part. Without a part number one is made up (AMS-XXXXXX), since it must be unique.
router.post('/parts', async (req, res) => {
  const b = req.body || {};
  const partNo = text(b.partNo, 60) || 'AMS-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const data = fields(b);
  if (!data.name) return res.status(400).json({ error: 'Unesite naziv dijela.' });
  if (await Part.findOne({ partNo })) return res.status(409).json({ error: `Dio s brojem ${partNo} već postoji.` });
  const doc = new Part({ partNo, ...data });
  await doc.save();
  res.status(201).json(doc);
});

// change a part (only the fields that are sent)
router.put('/parts/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'bad id' });
  const doc = await Part.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Dio nije pronađen.' });
  const b = req.body || {};
  const partNo = text(b.partNo, 60);
  if (partNo && partNo !== doc.partNo) {
    if (await Part.findOne({ partNo })) return res.status(409).json({ error: `Dio s brojem ${partNo} već postoji.` });
    doc.partNo = partNo;
  }
  Object.assign(doc, fields(b));
  await doc.save(); // save() (not update) so the search text is rebuilt
  res.json(doc);
});

router.delete('/parts/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'bad id' });
  const gone = await Part.findByIdAndDelete(req.params.id);
  if (!gone) return res.status(404).json({ error: 'Dio nije pronađen.' });
  res.json({ ok: true });
});

// ---------- tires ----------
const SEASONS = ['ljetne', 'zimske', 'cjelogodisnje'];
const size = (v, min, max) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return n >= min && n <= max ? n : null;
};

function tireFields(b) {
  const out = {};
  if (b.brand !== undefined) out.brand = text(b.brand, 60);
  if (b.model !== undefined) out.model = text(b.model, 80);
  if (b.width !== undefined) out.width = size(b.width, 100, 400);
  if (b.profile !== undefined) out.profile = size(b.profile, 20, 95);
  if (b.rim !== undefined) out.rim = size(b.rim, 10, 24);
  if (b.season !== undefined) out.season = SEASONS.includes(b.season) ? b.season : 'ljetne';
  if (b.load !== undefined) out.load = text(String(b.load), 10);
  if (b.speed !== undefined) out.speed = text(b.speed, 3).toUpperCase();
  if (b.xl !== undefined) out.xl = b.xl === true;
  if (b.runflat !== undefined) out.runflat = b.runflat === true;
  if (b.fuel !== undefined) out.fuel = text(b.fuel, 1).toUpperCase();
  if (b.wet !== undefined) out.wet = text(b.wet, 1).toUpperCase();
  if (b.noise !== undefined) out.noise = size(b.noise, 40, 90) ?? undefined;
  if (b.img !== undefined) out.img = text(b.img, 500);
  if (b.price !== undefined) out.price = Math.max(0, Math.round(Number(b.price) * 100) / 100 || 0);
  if (b.inStock !== undefined) out.stock = b.inStock === true ? 1 : 0;
  else if (b.stock !== undefined) out.stock = Math.max(0, Math.floor(Number(b.stock)) || 0);
  return out;
}
const sizeMissing = t => !t.width || !t.profile || !t.rim;

// list / search tires: by brand or model text, or by size like "205/55 16"
router.get('/tires', async (req, res) => {
  const q = text(req.query.q, 40);
  const filter = {};
  const nums = q.match(/\d{2,3}/g) || [];
  if (q && /^[\d\s/rR.]+$/.test(q)) {
    const [w, p, r] = nums.map(Number);
    if (w) filter.width = w;
    if (p) filter.profile = p;
    if (r) filter.rim = r;
  } else if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ brand: re }, { model: re }, { code: re }];
  }
  res.json(await Tire.find(filter).sort({ updatedAt: -1 }).limit(200).lean());
});

router.post('/tires', async (req, res) => {
  const b = req.body || {};
  const data = tireFields(b);
  if (!data.brand) return res.status(400).json({ error: 'Unesite proizvođača gume.' });
  if (sizeMissing(data)) return res.status(400).json({ error: 'Unesite ispravnu dimenziju (širina, visina, promjer).' });
  const code = text(b.code, 60) || 'G-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  if (await Tire.findOne({ code })) return res.status(409).json({ error: `Guma sa šifrom ${code} već postoji.` });
  res.status(201).json(await Tire.create({ code, ...data }));
});

router.put('/tires/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'bad id' });
  const data = tireFields(req.body || {});
  for (const k of ['width', 'profile', 'rim']) {
    if (k in data && !data[k]) return res.status(400).json({ error: 'Unesite ispravnu dimenziju (širina, visina, promjer).' });
  }
  const code = text(req.body?.code, 60);
  if (code) {
    const other = await Tire.findOne({ code });
    if (other && String(other._id) !== req.params.id) return res.status(409).json({ error: `Guma sa šifrom ${code} već postoji.` });
    data.code = code;
  }
  const tire = await Tire.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true }).lean();
  if (!tire) return res.status(404).json({ error: 'Guma nije pronađena.' });
  res.json(tire);
});

router.delete('/tires/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'bad id' });
  const gone = await Tire.findByIdAndDelete(req.params.id);
  if (!gone) return res.status(404).json({ error: 'Guma nije pronađena.' });
  res.json({ ok: true });
});

// orders, newest first (?status=nova to show only new ones)
router.get('/orders', async (req, res) => {
  const status = text(req.query.status, 20);
  const filter = ORDER_STATUSES.includes(status) ? { status } : {};
  res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(200).lean());
});

router.patch('/orders/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'bad id' });
  const status = text(req.body?.status, 20);
  if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Nepoznat status.' });
  const order = await Order.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true }).lean();
  if (!order) return res.status(404).json({ error: 'Narudžba nije pronađena.' });
  res.json(order);
});

export default router;
