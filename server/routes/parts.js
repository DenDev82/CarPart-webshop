import { Router } from "express";
import { Part, norm } from "../models/Part.js";

const router = Router();
const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// query values must be plain short text (blocks tricks like ?make[$ne]=x and huge searches)
const text = (v, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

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

export default router;
