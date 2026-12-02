import { Router } from "express";
import mongoose from "mongoose";
import { Part } from "../models/Part.js";
import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();
router.use(adminAuth);

// add a part, or update it if a part with this partNo already exists
router.post('/parts', async (req, res) => {
  const b = req.body || {};
  if (!b.partNo || typeof b.partNo !== 'string') return res.status(400).json({ error: "partNo is required" });

  const doc = (await Part.findOne({ partNo: b.partNo })) || new Part({ partNo: b.partNo });
  for (const k of ['brand', 'name', 'category', 'price', 'stock', 'oem', 'cross', 'fits']) {
    if (b[k] !== undefined) doc[k] = b[k];
  }
  try {
    await doc.save();
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
  res.json(doc);
});

// delete a part by its MongoDB _id
router.delete('/parts/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "bad id" });
  const gone = await Part.findByIdAndDelete(req.params.id);
  if (!gone) return res.status(404).json({ error: "part not found" });
  res.json({ ok: true });
});

export default router;
