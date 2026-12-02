import { Router } from 'express';
import { fetchLevel } from '../services/catalogFetch.js';

const router = Router();

// GET /api/catalog/:level?someId=123
router.get('/:level', async (req, res) => {
  try {
    res.json(await fetchLevel(req.params.level, req.query));
  } catch (e) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    console.error('CATALOG ERROR:', req.originalUrl, e.message);
    res.status(e.limitReached ? 503 : 502).json({
      error: e.limitReached ? 'Katalog je trenutno nedostupan, pokušajte kasnije.' : e.message,
    });
  }
});

export default router;
