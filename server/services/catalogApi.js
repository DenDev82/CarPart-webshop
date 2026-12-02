import { config } from '../config.js';
import { CacheEntry } from '../models/CacheEntry.js';
import { ApiUsage } from '../models/ApiUsage.js';

const today = () => new Date().toISOString().slice(0, 10);
const DAY_MS = 86400000;

// how many real calls were made today
export async function usageToday() {
  const u = await ApiUsage.findOne({ day: today() }).lean();
  const calls = u?.calls || 0;
  return { day: today(), calls, limit: config.dailyLimit, left: Math.max(0, config.dailyLimit - calls) };
}

// gives one call back to today's budget (for calls that never reached the API or were refused)
const refund = () => ApiUsage.updateOne({ day: today() }, { $inc: { calls: -1 } });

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
    await refund();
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
    // the request never reached the API (wrong address, no internet, firewall...)
    await refund();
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
      await refund(); // key rejected: the call did no work
      err.authError = true;
      err.message = `API key rejected (${res.status}): ${why}`;
    }
    throw err;
  }
  return res.json();
}

const isFresh = (entry, maxAgeDays) =>
  entry && Date.now() - new Date(entry.fetchedAt).getTime() < maxAgeDays * DAY_MS;

// Only looks in MongoDB. Returns null if the answer is not cached (never calls the API).
export async function readCache(pathAndQuery, maxAgeDays = config.cacheDays) {
  const hit = await CacheEntry.findOne({ key: pathAndQuery }).lean();
  return isFresh(hit, maxAgeDays) ? hit.data : null;
}

// Is `id` listed in any cached answer whose key starts with `keyPrefix`?
// e.g. cacheHasId('/models/list', 'models.modelId', 123): "do we know model 123?"
// Used to refuse made-up ids before they cost an API call.
export async function cacheHasId(keyPrefix, field, id) {
  const prefix = keyPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const n = Number(id);
  const found = await CacheEntry.exists({
    key: { $regex: '^' + prefix },
    ['data.' + field]: { $in: [n, String(id)] },
  });
  return Boolean(found);
}

// requests that are already on their way to the API, so the same one is never sent twice at once
const inFlight = new Map();

// MongoDB first; the API only if the answer is missing or older than maxAgeDays.
//  check(data):  optional; if it returns false the answer is NOT cached and an error is thrown
//  beforeLive(): optional; runs just before a real API call (e.g. the per-visitor limit); may throw
//  stale:        if the API call fails, return an old cached copy instead of an error (default on)
export async function cachedCall(
  pathAndQuery,
  { maxAgeDays = config.cacheDays, check, beforeLive, stale = true } = {}
) {
  const hit = await CacheEntry.findOne({ key: pathAndQuery }).lean();
  if (isFresh(hit, maxAgeDays)) return hit.data;

  if (inFlight.has(pathAndQuery)) return inFlight.get(pathAndQuery);

  const job = (async () => {
    try {
      if (beforeLive) await beforeLive();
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
    } catch (e) {
      // an old copy is better than an error page (limit reached, API down, ...)
      if (stale && hit) {
        console.warn(`[cache] using old copy of ${pathAndQuery}: ${e.message}`);
        return hit.data;
      }
      throw e;
    } finally {
      inFlight.delete(pathAndQuery);
    }
  })();

  inFlight.set(pathAndQuery, job);
  return job;
}
