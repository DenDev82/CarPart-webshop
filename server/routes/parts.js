import { safeRouter } from '../services/safeRouter.js';
import { Part, norm } from "../models/Part.js";
import { text } from '../services/text.js';

const router = safeRouter();
const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


const distinctFit = async (match, field) =>
  (
    await Part.aggregate([
      { $unwind: '$fits' },
      { $match: match },
      { $group: { _id: '$fits.' + field } },
      { $sort: { _id: 1 } },
    ])
  )
    .map(x => x._id)
    .filter(Boolean);

router.get('/filters/makes', async (req, res) => {
  res.json(await distinctFit({}, 'make'));
});
router.get('/filters/models', async (req, res) => {
  res.json(await distinctFit({ 'fits.make': text(req.query.make) }, 'model'));
});
router.get('/filters/engines', async (req, res) => {
  res.json(await distinctFit({ 'fits.make': text(req.query.make), 'fits.model': text(req.query.model) }, 'engine'));
});

router.get('/parts', async (req, res) => {
  const q = text(req.query.q, 50);
  const make = text(req.query.make);
  const model = text(req.query.model);
  const engine = text(req.query.engine);
  const cat = text(req.query.cat);
  const filter = {};

  const fit = {};
  if (make) fit.make = make;
  if (model) fit.model = model;
  if (engine) fit.engine = engine;
  if (Object.keys(fit).length) filter.fits = { $elemMatch: fit };
  if (cat) filter.category = cat;
  if (q && norm(q)) filter.searchKey = new RegExp(escapeRegex(norm(q)));

  const parts = await Part.find(filter).sort({ stock: -1, name: 1 }).limit(60).lean();
  res.json(parts);
});

// Which of OUR parts match these OEM numbers? Used on the vehicle page.
// POST /api/parts/by-oem  { "numbers": ["1K0698151", "5K0 698 151 A", ...] }  (max 300)
// Matches OEM numbers, cross numbers and part numbers, ignoring spaces, dashes and dots.
router.post('/parts/by-oem', async (req, res) => {
  const list = Array.isArray(req.body?.numbers) ? req.body.numbers : [];
  const numbers = [...new Set(list.filter(n => typeof n === 'string').map(norm))]
    .filter(n => n.length >= 3 && n.length <= 40)
    .slice(0, 300);
  if (!numbers.length) return res.json([]);

  // searchKey is "partno|brand|name|oem1|oem2|cross1..." (all normalized): match whole entries only
  const re = new RegExp('(^|\\|)(' + numbers.map(escapeRegex).join('|') + ')(\\||$)');
  const parts = await Part.find({ searchKey: re }).sort({ stock: -1, price: 1 }).limit(300).lean();
  res.json(parts);
});

// parts the admin added for one car (picked from the lists), for the vehicle page
router.get('/parts/by-vehicle', async (req, res) => {
  const vehicleId = text(req.query.vehicleId, 12);
  if (!/^\d+$/.test(vehicleId)) return res.json([]);
  res.json(await Part.find({ 'fits.vehicleId': vehicleId }).sort({ stock: -1, price: 1 }).limit(300).lean());
});

export default router;
