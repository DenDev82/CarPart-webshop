// Loads tires from a price list (CSV) into MongoDB. Costs NO API calls.
//   npm run import-tires -- templates/tires-template.csv
// Columns (see templates/tires-template.csv): code, brand, model, size, season, price, stock
//   optional: load, speed, xl, runflat, fuel, wet, noise, img
// Works with comma or semicolon separated files (Excel in Bosnian saves with ";").
// Running it again updates prices and stock (tires are matched by "code").
import fs from 'fs';
import mongoose from 'mongoose';
import { parse } from 'csv-parse/sync';
import { config } from '../config.js';
import { Tire } from '../models/Tire.js';
import { rowToTire } from '../services/tireCsv.js';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run import-tires -- path/to/tires.csv');
  process.exit(1);
}

const raw = fs.readFileSync(file, 'utf8');
const firstLine = raw.split(/\r?\n/)[0];
const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
const rows = parse(raw, {
  columns: h => h.map(x => x.trim().toLowerCase()),
  skip_empty_lines: true,
  trim: true,
  bom: true,
  delimiter,
});

await mongoose.connect(config.mongoUri);
let saved = 0;
const skipped = [];
for (const [i, r] of rows.entries()) {
  const tire = rowToTire(r);
  if (!tire) {
    skipped.push(i + 2); // +2: header line, and lines count from 1
    continue;
  }
  await Tire.updateOne({ code: tire.code }, { $set: tire }, { upsert: true });
  saved++;
}
console.log(`Saved ${saved} tires.`);
if (skipped.length) console.log(`Skipped lines without a code or a readable size: ${skipped.slice(0, 30).join(', ')}`);
await mongoose.disconnect();
