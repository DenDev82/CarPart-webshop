import { config } from '../config.js';
import { CacheEntry } from '../models/CacheEntry.js';

async function liveCall(pathAndQuery) {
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