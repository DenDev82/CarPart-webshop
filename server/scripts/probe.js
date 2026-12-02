// Try any RapidAPI endpoint once and see what it returns.
// Usage (from the server folder):
//   npm run probe -- "/manufacturers/list/type-id/1"
// The answer is cached in MongoDB (so running it again is free),
// saved in full to data/raw/, and its structure is printed here.
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { config } from '../config.js';
import { cachedCall, usageToday } from '../services/catalogApi.js';

const apiPath = process.argv[2];
if (!apiPath || !apiPath.startsWith('/')) {
  console.error('Use: npm run probe -- "/path/from/rapidapi/snippet"');
  process.exit(1);
}

// short description of the shape: keys, array lengths, first item of each array
function shape(value, depth = 0) {
  const pad = '  '.repeat(depth);
  if (Array.isArray(value)) {
    console.log(`${pad}[array of ${value.length}]`);
    if (value.length && depth < 4) shape(value[0], depth + 1);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value).slice(0, 40)) {
      if (v && typeof v === 'object') {
        console.log(`${pad}${k}:`);
        if (depth < 4) shape(v, depth + 1);
      } else {
        console.log(`${pad}${k}: ${JSON.stringify(v)}`);
      }
    }
  } else {
    console.log(pad + JSON.stringify(value));
  }
}

await mongoose.connect(config.mongoUri);
try {
  const data = await cachedCall(apiPath);

  const dir = path.resolve('../data/raw');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, apiPath.replace(/[^\w-]+/g, '_').slice(0, 150) + '.json');
  fs.writeFileSync(file, JSON.stringify(data, null, 2));

  console.log('Structure:\n');
  shape(data);
  console.log('\nFull answer saved to', file);
} catch (e) {
  console.error('ERROR:', e.message);
} finally {
  const u = await usageToday();
  console.log(`API calls today: ${u.calls} / ${u.limit}`);
  await mongoose.disconnect();
}
