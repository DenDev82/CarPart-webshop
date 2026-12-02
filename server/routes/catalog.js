import { Router } from 'express';
import { cachedCall } from '../services/catalogApi.js';
import { LEVELS } from '../catalogLevels.js';

const router = Router();

router.get('/:level', async (req, res) => {
  const level = LEVELS[req.params.level];
  if (!level) return res.status(404).json({ error: 'unknown level' });

  // fill the {placeholders}; only plain numbers are accepted
  let path = level.path;
  for (const [, name] of level.path.matchAll(/\{(\w+)\}/g)) {
    const v = req.query[name];
    if (!/^\d+$/.test(v || '')) return res.status(400).json({ error: `bad or missing ${name}` });
    path = path.replaceAll(`{${name}}`, v);
  }

  // adds ?page= or &page= depending on whether the path already has a query string
  const pageUrl = n => `${path}${path.includes('?') ? '&' : '?'}page=${n}&perPage=100`;

  try {
    let data;
    if (level.listKey) {
      // paged endpoint: fetch the pages and merge them
      const first = await cachedCall(pageUrl(1));
      data = [...(first[level.listKey] || [])];
      const last = Math.min(first.totalPages || 1, level.maxPages || 99);
      for (let p = 2; p <= last; p++) {
        const next = await cachedCall(pageUrl(p));
        data.push(...(next[level.listKey] || []));
      }
    } else {
      data = await cachedCall(path);
    }
    res.json(level.transform ? level.transform(data) : data);
  } catch (e) {
    console.error('CATALOG ERROR:', req.originalUrl, e.message);
    res.status(502).json({ error: e.message });
  }
});

export default router;