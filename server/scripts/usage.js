// Shows where today's API calls went: every answer saved to the cache today.
//   npm run usage
import mongoose from 'mongoose';
import { config } from '../config.js';
import { CacheEntry } from '../models/CacheEntry.js';
import { usageToday } from '../services/catalogApi.js';

await mongoose.connect(config.mongoUri);
const since = new Date(new Date().toISOString().slice(0, 10)); // today, 00:00 UTC
const rows = await CacheEntry.find({ fetchedAt: { $gte: since } }, { key: 1, fetchedAt: 1 })
  .sort({ fetchedAt: 1 })
  .lean();

// group by endpoint: "/models/list/..." -> "models"
const groups = {};
for (const r of rows) {
  const name = r.key.split('/')[1] || r.key;
  groups[name] = (groups[name] || 0) + 1;
}

const u = await usageToday();
console.log(`Calls counted today: ${u.calls} / ${u.limit}`);
console.log(`Answers saved today: ${rows.length}`);
for (const [name, n] of Object.entries(groups)) console.log(`  ${name}: ${n}`);
console.log('\nLast 15:');
for (const r of rows.slice(-15)) console.log(`  ${r.fetchedAt.toISOString().slice(11, 19)}  ${r.key}`);
await mongoose.disconnect();
