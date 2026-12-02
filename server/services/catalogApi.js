import mongoose from 'mongoose';
import { config } from '../config.js';
import { CacheEntry } from '../models/CacheEntry.js';

// One document per day: { day: '2026-12-02', calls: 37 }
// Counts only REAL API calls (cache hits are free and not counted).
const ApiUsage = mongoose.model(
  'ApiUsage',
  new mongoose.Schema({ day: { type: String, unique: true }, calls: { type: Number, default: 0 } })
);

const today = () => new Date().toISOString().slice(0, 10);
const DAY_MS = 86400000;

// how many real calls were made today
export async function usageToday() {
  const u = await ApiUsage.findOne({ day: today() }).lean();
  const calls = u?.calls || 0;
  return { day: today(), calls, limit: config.dailyLimit, left: Math.max(0, config.dailyLimit - calls) };
}

async function liveCall(pathAndQuery) {
  const base = config.apiBaseUrl || (config.rapidHost && `https://${config.rapidHost}`);
  if (!config.rapidKey || !base) {
    throw new Error('API_KEY and API_BASE_URL (or RAPIDAPI_KEY and RAPIDAPI_HOST) must be set in server/.env');
  }

  // reserve one call from today's budget; refuse if the budget is used up
  const u = await ApiUsage.findOneAndUpdate(
    { day: today() },
    { $inc: { calls: 1 } },
    { upsert: true, new: true }
  );
  if (u.calls > config.dailyLimit) {
    await ApiUsage.updateOne({ day: today() }, { $inc: { calls: -1 } });
    const err = new Error(`Daily API limit reached (${config.dailyLimit}). Try again tomorrow.`);
    err.limitReached = true;
    throw err;
  }

  const headers = { [config.apiKeyHeader]: config.rapidKey };
  if (!config.apiBaseUrl && config.rapidHost) headers['x-rapidapi-host'] = config.rapidHost; // RapidAPI only

  let res;
  try {
    res = await fetch(base + pathAndQuery, { headers });
  } catch (e) {
    // the request never reached the API (wrong address, no internet, firewall...):
    // give the call back to today's budget and show the real reason
    await ApiUsage.updateOne({ day: today() }, { $inc: { calls: -1 } });
    const c = e.cause || {};
    const err = new Error(
      `Could not reach ${base} (${c.code || ''} ${c.message || e.message}). ` +
        'Check RAPIDAPI_HOST / API_BASE_URL in server/.env and your internet connection.'
    );
    err.networkError = true;
    throw err;
  }
  if (!res.ok) {
    // the API's own explanation, e.g. "Invalid API key" or "You are not subscribed to this API"
    const why = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
    const err = new Error(`API error ${res.status} on ${pathAndQuery}: ${why}`);
    if (res.status === 429) err.limitReached = true; // the API itself says: no more today
    if (res.status === 401 || res.status === 403) {
      // key rejected: the call did no work, so give it back to today's budget
      await ApiUsage.updateOne({ day: today() }, { $inc: { calls: -1 } });
      err.authError = true;
      err.message = `API key rejected (${res.status}): ${why}`;
    }
    throw err;
  }
  return res.json();
}

// Only looks in MongoDB. Returns null if the answer is not cached (never calls the API).
export async function readCache(pathAndQuery, maxAgeDays = 30) {
  const hit = await CacheEntry.findOne({ key: pathAndQuery }).lean();
  if (hit && Date.now() - new Date(hit.fetchedAt).getTime() < maxAgeDays * DAY_MS) return hit.data;
  return null;
}

// MongoDB first, the API only if the answer is missing or older than maxAgeDays.
// check(data): optional; if it returns false the answer is NOT cached and an error is thrown
// (so a wrong-format answer is never saved as if it were real data).
export async function cachedCall(pathAndQuery, maxAgeDays = 30, check) {
  const hit = await readCache(pathAndQuery, maxAgeDays);
  if (hit) return hit;

  const data = await liveCall(pathAndQuery);
  if (check && !check(data)) {
    const err = new Error(
      `Unexpected answer format on ${pathAndQuery}: ${JSON.stringify(data).slice(0, 200)}`
    );
    err.formatError = true;
    throw err;
  }
  await CacheEntry.findOneAndUpdate(
    { key: pathAndQuery },
    { data, fetchedAt: new Date() },
    { upsert: true }
  );
  return data;
}
