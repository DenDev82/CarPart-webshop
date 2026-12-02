import crypto from "crypto";
import { config } from "../config.js";

// compares in constant time, so the key can't be guessed by measuring response times
const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export function adminAuth(req, res, next) {
  const key = req.get('x-admin-key');
  if (config.adminKey && key && same(key, config.adminKey)) return next();
  res.status(401).json({ error: "unauthorized" });
}
