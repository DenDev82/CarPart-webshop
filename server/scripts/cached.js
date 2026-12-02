// Which vehicles already have their parts saved in MongoDB, and how those parts are
// sorted into the website's category cards. Costs NO API calls.
//
//   npm run cached                  list the vehicles whose parts are cached
//   npm run cached -- 12345         show the category cards for vehicle 12345
//   npm run cached -- 12345 --all   ...and every part name in every card
import mongoose from 'mongoose';
import { config } from '../config.js';
import { CacheEntry } from '../models/CacheEntry.js';
import { fetchLevel } from '../services/catalogFetch.js';
import { groupParts } from '../../client/src/data/partGroups.js';

const [vehicleArg] = process.argv.slice(2).filter(a => /^\d+$/.test(a));
const ALL = process.argv.includes('--all');

// finds the make, model and engine names of a vehicle from the cached lists
async function describe(vehicleId) {
  const vid = Number(vehicleId);
  const types = await CacheEntry.findOne(
    { key: /^\/types\//, 'data.modelTypes.vehicleId': { $in: [vid, String(vid)] } },
    { key: 1, 'data.modelTypes': 1 }
  ).lean();
  const engine = types?.data.modelTypes.find(t => Number(t.vehicleId) === vid);
  const modelId = Number(types?.key.match(/list-vehicles-types\/(\d+)/)?.[1]);

  const models = modelId
    ? await CacheEntry.findOne(
        { key: /^\/models\/list/, 'data.models.modelId': { $in: [modelId, String(modelId)] } },
        { key: 1, 'data.models': 1 }
      ).lean()
    : null;
  const model = models?.data.models.find(m => Number(m.modelId) === modelId);
  const makeId = Number(models?.key.match(/manufacturer-id\/(\d+)/)?.[1]);

  const makes = makeId
    ? await CacheEntry.findOne({ key: /^\/manufacturers\/list/ }, { 'data.manufacturers': 1 }).lean()
    : null;
  const make = makes?.data.manufacturers.find(m => Number(m.manufacturerId) === makeId);

  const kw = Math.round(Number(engine?.powerKw)) || '';
  return [make?.manufacturerName, model?.modelName, engine?.typeEngineName, kw && `${kw} kW`]
    .filter(Boolean)
    .join(' · ') || '(name not in cache)';
}

await mongoose.connect(config.mongoUri);
try {
  if (!vehicleArg) {
    // every cached first page of a vehicle's parts list
    const rows = await CacheEntry.find(
      { key: /list-products-names-with-category\?vehicleId=\d+.*page=1&/ },
      { key: 1, fetchedAt: 1 }
    ).lean();
    if (!rows.length) {
      console.log('No vehicle has its parts cached yet.');
      console.log('Open one car on the website (make -> model -> engine): that costs about 8 API calls,');
      console.log('then run this again.');
    } else {
      console.log(`Vehicles with cached parts: ${rows.length}\n`);
      for (const r of rows) {
        const id = r.key.match(/vehicleId=(\d+)/)[1];
        console.log(`  ${id.padEnd(8)} ${await describe(id)}   (saved ${r.fetchedAt.toISOString().slice(0, 10)})`);
      }
      console.log('\nShow how one is sorted:  npm run cached -- <number from the first column>');
    }
  } else {
    const data = await fetchLevel('products', { vehicleId: vehicleArg }, { cacheOnly: true });
    if (!data) {
      console.log(`Parts of vehicle ${vehicleArg} are not cached (run "npm run cached" to see which are).`);
    } else {
      console.log(`${await describe(vehicleArg)}\n`);
      const groups = groupParts(data);
      for (const g of groups) {
        const list = ALL || g.key === 'ostalo' ? g.products : g.products.slice(0, 4);
        console.log(`${g.name} (${g.products.length})`);
        for (const p of list) console.log(`    ${p.name}${g.key === 'ostalo' || ALL ? `   [${p.sub}]` : ''}`);
        if (list.length < g.products.length) console.log(`    ... and ${g.products.length - list.length} more`);
      }
      const other = groups.find(g => g.key === 'ostalo');
      console.log(`\n${other ? other.products.length : 0} parts did not fit any category (listed under "Ostali dijelovi").`);
      console.log('Tip: add --all to see every part in every category.');
    }
  }
} finally {
  await mongoose.disconnect();
}
