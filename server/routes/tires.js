import { safeRouter } from '../services/safeRouter.js';
import { Tire } from '../models/Tire.js';

const router = safeRouter();

// a size value from the address, e.g. ?w=205; anything else (text, tricks like w[$ne]=1) is ignored
const num = (v, min, max) => {
  if (typeof v !== 'string' || !/^\d{2,3}(\.5)?$/.test(v)) return null;
  const n = Number(v);
  return n >= min && n <= max ? n : null;
};

// the sizes we have, most stocked first (for the "Dimenzije u ponudi" buttons)
router.get('/tires/sizes', async (req, res) => {
  const rows = await Tire.aggregate([
    { $group: {
      _id: { width: '$width', profile: '$profile', rim: '$rim' },
      count: { $sum: 1 },
      inStock: { $sum: { $cond: [{ $gt: ['$stock', 0] }, 1, 0] } },
    } },
    { $sort: { inStock: -1, count: -1 } },
    { $limit: 60 },
  ]);
  res.json(rows.filter(r => r._id?.width).map(r => ({ ...r._id, count: r.count, inStock: r.inStock })));
});

// GET /api/tires?w=205&p=55&r=16   (all three optional; season and brand are filtered in the browser)
router.get('/tires', async (req, res) => {
  const filter = {};
  const w = num(req.query.w, 100, 400);
  const p = num(req.query.p, 20, 95);
  const r = num(req.query.r, 10, 24);
  if (w) filter.width = w;
  if (p) filter.profile = p;
  if (r) filter.rim = r;
  const tires = await Tire.find(filter).sort({ stock: -1, price: 1 }).limit(200).lean();
  res.json(tires);
});

export default router;
