// Turns the cart sent by the browser into lines with the CURRENT prices from the database.
// The browser's own prices are never trusted.
import mongoose from 'mongoose';
import { Part } from '../models/Part.js';
import { Tire } from '../models/Tire.js';

const MAX_LINES = 50;

// input: [{ kind: 'part' | 'tire', id, qty }]
// output: { lines: [{ kind, ref, name, brand, partNo, price, qty, inStock, img }], total, missing: [id...] }
export async function priceCart(input) {
  const wanted = (Array.isArray(input) ? input : [])
    .filter(i => i && (i.kind === 'part' || i.kind === 'tire') && mongoose.isValidObjectId(i.id))
    .slice(0, MAX_LINES)
    .map(i => ({ kind: i.kind, id: String(i.id), qty: Math.min(99, Math.max(1, Math.floor(Number(i.qty)) || 1)) }));

  const ids = kind => wanted.filter(i => i.kind === kind).map(i => i.id);
  const [parts, tires] = await Promise.all([
    ids('part').length ? Part.find({ _id: { $in: ids('part') } }).lean() : [],
    ids('tire').length ? Tire.find({ _id: { $in: ids('tire') } }).lean() : [],
  ]);
  const found = new Map([...parts.map(p => ['part' + p._id, p]), ...tires.map(t => ['tire' + t._id, t])]);

  const lines = [];
  const missing = [];
  for (const i of wanted) {
    const d = found.get(i.kind + i.id);
    // gone from the shop, or no price (those are inquiries, not orders)
    if (!d || !(d.price > 0)) {
      missing.push(i.id);
      continue;
    }
    lines.push({
      kind: i.kind,
      ref: i.id,
      name: i.kind === 'tire' ? `${d.brand || ''} ${d.model || ''} ${d.width}/${d.profile} R${d.rim}`.trim() : d.name,
      brand: d.brand || '',
      partNo: i.kind === 'tire' ? d.code : d.partNo,
      price: d.price,
      qty: i.qty,
      inStock: d.stock > 0,
      img: d.img || '',
    });
  }
  const total = Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100;
  return { lines, total, missing };
}
