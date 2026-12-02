import { Router } from 'express';

// An Express router whose async routes can't crash the server:
// an error inside a route goes to the error handler in app.js (answer 500) instead.
export function safeRouter() {
  const router = Router();
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    const original = router[method].bind(router);
    router[method] = (path, ...handlers) =>
      original(
        path,
        ...handlers.map(fn => (req, res, next) => {
          try {
            const result = fn(req, res, next);
            if (result?.catch) result.catch(next);
          } catch (e) {
            next(e);
          }
        })
      );
  }
  return router;
}
