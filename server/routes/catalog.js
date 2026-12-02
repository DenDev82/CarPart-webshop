import { Router } from 'express';
import { fetchLevel } from '../services/catalogFetch.js';
import { createLimiter } from '../services/rateLimit.js';
import { config } from '../config.js';

const router = Router();

// each visitor can cause at most N real API calls per hour (cached pages are not counted)
const takeLiveCall = createLimiter({
  max: config.liveCallsPerIpHour,
  windowMs: 60 * 60 * 1000,
  message: 'Previše novih upita. Pokušajte ponovo za sat vremena ili nas kontaktirajte.',
});

// GET /api/catalog/:level?someId=123
router.get('/:level', async (req, res) => {
  try {
    const data = await fetchLevel(req.params.level, req.query, {
      beforeLive: () => takeLiveCall(req.ip),
    });
    // browsers may keep the answer for an hour: fewer requests to this server
    res.set('Cache-Control', 'public, max-age=3600');
    res.json(data);
  } catch (e) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    console.error('CATALOG ERROR:', req.originalUrl, e.message);
    res.status(e.limitReached ? 503 : 502).json({
      error: 'Katalog je trenutno nedostupan, pokušajte kasnije.',
    });
  }
});

export default router;
