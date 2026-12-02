// Fills MongoDB with makes -> models -> engines for the cars in preloadList.js,
// most popular first, and stops when today's API budget is used up.
// Run it again the next day: everything already cached is skipped for free.
//
//   npm run preload                  use the whole daily budget
//   npm run preload -- --plan        no API calls: only shows what is left and what it costs
//   npm run preload -- --reserve 10  leave 10 calls for customers browsing the site
//   npm run preload -- --plan --show list the chosen model names (to trim preloadList.js)
import mongoose from 'mongoose';
import { config } from '../config.js';
import { usageToday } from '../services/catalogApi.js';
import { fetchLevel } from '../services/catalogFetch.js';
import { PRELOAD, MIN_YEAR } from '../preloadList.js';
import { findMake, pickModels, roundRobin } from '../services/preloadPlan.js';

const args = process.argv.slice(2);
const PLAN = args.includes('--plan');
const reserveAt = args.indexOf('--reserve');
const RESERVE = reserveAt >= 0 ? Number(args[reserveAt + 1]) || 0 : 0;
const SHOW = args.includes('--show');

class Stop extends Error {}

// loads a level; in --plan mode only from the cache. Stops the whole run when the budget is gone.
async function load(level, params) {
  if (PLAN) return fetchLevel(level, params, { cacheOnly: true });

  const cached = await fetchLevel(level, params, { cacheOnly: true });
  if (cached) return cached;

  if ((await usageToday()).left <= RESERVE) throw new Stop('daily budget used up');
  try {
    return await fetchLevel(level, params);
  } catch (e) {
    if (e.limitReached || e.authError || e.networkError || e.formatError) throw new Stop(e.message);
    throw e;
  }
}

await mongoose.connect(config.mongoUri);
const start = (await usageToday()).calls;
let needed = 0; // calls still needed (estimate)
let stopped = '';

try {
  // 1) manufacturers
  const makes = await load('manufacturers');
  if (!makes) {
    console.log('Manufacturers are not cached yet: 1 call, then run --plan again for exact numbers.');
    needed += 1 + PRELOAD.length * 2;
  } else {
    // 2) model lists for every make in the list
    const lists = [];
    let makesMissing = 0;
    for (const entry of PRELOAD) {
      const make = findMake(makes, entry);
      if (!make) {
        console.log(`! Make not found in catalog: ${entry.make.join(' / ')} (check the spelling in preloadList.js)`);
        continue;
      }
      let models = null;
      try {
        models = await load('models', { manufacturerId: make.id });
      } catch (e) {
        if (e instanceof Stop) throw e;
        console.log(`! ${make.name}: ${e.message}`);
      }
      if (!models) {
        makesMissing++;
        console.log(`${make.name}: model list not cached yet (about 2 calls; engine count unknown)`);
        continue;
      }

      const picked = pickModels(models, entry.models, MIN_YEAR);
      console.log(`${make.name}: ${picked.length} model generations to load`);
      if (SHOW) for (const m of picked) console.log(`    ${m.name}  ${String(m.from ?? '').slice(0, 4)}-${String(m.to ?? '').slice(0, 4)}`);
      lists.push(picked.map(m => ({ ...m, make: make.name })));
    }
    needed += makesMissing * 2; // a model list is usually 1-3 pages
    if (makesMissing) {
      console.log(`\nNOTE: ${makesMissing} makes have no cached model list yet, so their engine lists are NOT`);
      console.log('counted below. Run --plan again after the first real run for the full number.');
    }

    // 3) engine lists, the most popular model of every make first
    const queue = roundRobin(lists);
    let done = 0;
    let errors = 0;
    for (const m of queue) {
      let engines = null;
      try {
        engines = await load('engines', { modelId: m.id });
      } catch (e) {
        if (e instanceof Stop) {
          stopped = e.message;
          needed += queue.length - done; // everything from here on is still missing
          break;
        }
        console.log(`! ${m.make} ${m.name}: ${e.message}`);
        if (++errors >= 2) { stopped = '2 errors in a row, stopping to save calls'; break; }
        continue;
      }
      errors = 0;
      if (engines) {
        done++;
        if (!PLAN) console.log(`  ok ${m.make} ${m.name}: ${engines.length} engines`);
      } else {
        needed++;
      }
    }
    console.log(`\nEngine lists cached: ${done} of ${queue.length} model generations.`);
  }
} catch (e) {
  if (e instanceof Stop) {
    stopped = e.message;
    needed += 1; // at least the step it stopped on
    console.log('(Run "npm run preload -- --plan" to see exactly what is left.)');
  } else {
    console.error('ERROR:', e.message);
  }
} finally {
  const u = await usageToday();
  if (!PLAN) console.log(`API calls used by this run: ${u.calls - start}`);
  if (stopped) console.log(`Stopped: ${stopped}. Run it again tomorrow to continue.`);
  console.log(`API calls today: ${u.calls} / ${u.limit}`);
  if (needed) {
    const perDay = Math.max(1, u.limit - RESERVE);
    console.log(`Still needed: about ${needed} calls (about ${Math.ceil(needed / perDay)} day(s) at ${perDay}/day).`);
  } else if (!stopped) {
    console.log('Everything in preloadList.js is cached.');
  }
  await mongoose.disconnect();
}
