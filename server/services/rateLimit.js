// Simple in-memory limit: at most `max` uses per `windowMs` for each key (visitor IP).
// Returns take(key), which throws an error with status 429 when the limit is reached.
export function createLimiter({ max, windowMs, message = 'Too many requests' }) {
  const hits = new Map(); // key -> list of timestamps

  return function take(key) {
    const now = Date.now();
    const recent = (hits.get(key) || []).filter(t => now - t < windowMs);
    if (recent.length >= max) {
      throw Object.assign(new Error(message), { status: 429 });
    }
    recent.push(now);
    hits.set(key, recent);

    // forget old visitors now and then, so memory doesn't grow forever
    if (hits.size > 5000) {
      for (const [k, list] of hits) if (!list.some(t => now - t < windowMs)) hits.delete(k);
    }
  };
}

// the same as Express middleware (for a general "requests per minute" limit)
export function limitMiddleware(options) {
  const take = createLimiter(options);
  return (req, res, next) => {
    try {
      take(req.ip);
      next();
    } catch (e) {
      res.status(429).json({ error: e.message });
    }
  };
}
