import { cachedCall, readCache } from './catalogApi.js';
import { LEVELS } from '../catalogLevels.js';

// Loads one catalog level (manufacturers, models, engines, ...) and returns clean data.
// Used by the website route AND the preload script, so both use the same cache keys.
// cacheOnly: true = never call the API; returns null if anything is missing from the cache.
export async function fetchLevel(name, params = {}, { cacheOnly = false } = {}) {
  const level = LEVELS[name];
  if (!level) throw Object.assign(new Error('unknown level'), { status: 404 });

  // fill the {placeholders}; only plain numbers are accepted
  let path = level.path;
  for (const [, key] of level.path.matchAll(/\{(\w+)\}/g)) {
    const v = String(params[key] ?? '');
    if (!/^\d+$/.test(v)) throw Object.assign(new Error(`bad or missing ${key}`), { status: 400 });
    path = path.replaceAll(`{${key}}`, v);
  }

  const call = cacheOnly ? readCache : cachedCall;
  // adds ?page= or &page= depending on whether the path already has a query string
  const pageUrl = n => `${path}${path.includes('?') ? '&' : '?'}page=${n}&perPage=100`;

  let data;
  if (level.listKey) {
    // paged endpoint: fetch the pages and merge them
    const first = await call(pageUrl(1));
    if (!first) return null;
    data = [...(first[level.listKey] || [])];
    const last = Math.min(first.totalPages || 1, level.maxPages || 99);
    for (let p = 2; p <= last; p++) {
      const next = await call(pageUrl(p));
      if (!next) return null;
      data.push(...(next[level.listKey] || []));
    }
  } else {
    data = await call(path);
    if (!data) return null;
  }
  return level.transform ? level.transform(data) : data;
}
