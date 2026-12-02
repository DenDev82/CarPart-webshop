import mongoose from 'mongoose';
import { config } from '../config.js';
import { CacheEntry } from '../models/CacheEntry.js';

// One document per day: { day: '2026-12-02', calls: 37 }
// Counts only REAL RapidAPI calls (cache hits are free and not counted).
const ApiUsage = mongoose.model(
  'ApiUsage',
  new mongoose.Schema({ day: { type: String, unique: true }, calls: { type: Number, default: 0 } })
);

const today = () => new Date().toISOString().slice(0, 10);

// how many real calls were made today
export async function usageToday() {
  const u = await ApiUsage.findOne({ day: today() }).lean();
  return { day: today(), calls: u?.calls || 0, limit: config.dailyLimit };
}

async function liveCall(pathAndQuery) {
  if (!config.rapidKey || !config.rapidHost) {
    throw new Error('RAPIDAPI_KEY or RAPIDAPI_HOST is missing in server/.env');
  }

  // reserve one call from today's budget; refuse if the budget is used up
  const u = await ApiUsage.findOneAndUpdate(
    { day: today() },
    { $inc: { calls: 1 } },
    { upsert: true, new: true }
  );
  if (u.calls > config.dailyLimit) {
    await ApiUsage.updateOne({ day: today() }, { $inc: { calls: -1 } });
    throw new Error(`Daily API limit reached (${config.dailyLimit}). Try again tomorrow.`);
  }

  const res = await fetch(`https://${config.rapidHost}${pathAndQuery}`, {
    headers: { 'x-rapidapi-key': config.rapidKey, 'x-rapidapi-host': config.rapidHost },
  });
  if (!res.ok) throw new Error(`API error ${res.status} on ${pathAndQuery}`);
  return res.json();
}

// MongoDB first, RapidAPI only if the answer is missing or older than maxAgeDays
export async function cachedCall(pathAndQuery, maxAgeDays = 30) {
  const hit = await CacheEntry.findOne({ key: pathAndQuery });
  if (hit && Date.now() - hit.fetchedAt.getTime() < maxAgeDays * 86400000) return hit.data;

  const data = await liveCall(pathAndQuery);
  await CacheEntry.findOneAndUpdate(
    { key: pathAndQuery },
    { data, fetchedAt: new Date() },
    { upsert: true }
  );
  return data;
}
