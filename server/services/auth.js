// Accounts: password hashing and the login cookie. Uses only Node's built-in crypto.
import crypto from 'crypto';
import { config } from '../config.js';
import { User } from '../models/User.js';

const COOKIE = 'ams_sesija';
const DAYS = 30;

// without SESSION_SECRET a random one is made at every start (everyone is logged out on restart)
const secret = config.sessionSecret || crypto.randomBytes(32).toString('hex');
if (!config.sessionSecret) console.warn('SESSION_SECRET is not set in .env: logins end when the server restarts.');

// ---------- passwords ----------
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function checkPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const a = crypto.scryptSync(password, salt, 64);
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- login cookie: "<userId>.<expires>.<signature>" ----------
const sign = text => crypto.createHmac('sha256', secret).update(text).digest('base64url');

export function setLoginCookie(res, userId) {
  const expires = Date.now() + DAYS * 86400000;
  const body = `${userId}.${expires}`;
  res.cookie(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true, // page scripts can't read it
    sameSite: 'lax', // other websites can't send it along with their requests
    secure: config.secureCookies,
    maxAge: DAYS * 86400000,
    path: '/',
  });
}

export function clearLoginCookie(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

function readCookie(req) {
  const raw = (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [id, expires, signature] = decodeURIComponent(raw.slice(COOKIE.length + 1)).split('.');
  if (!id || !expires || !signature) return null;
  const expected = sign(`${id}.${expires}`);
  const ok = expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  if (!ok || Number(expires) < Date.now() || !/^[a-f0-9]{24}$/.test(id)) return null;
  return id;
}

// ---------- middleware ----------
// sets req.user when the visitor is logged in (otherwise req.user is null)
export async function loadUser(req, res, next) {
  req.user = null;
  const id = readCookie(req);
  if (id) {
    try {
      req.user = await User.findById(id).lean();
    } catch {
      req.user = null;
    }
  }
  next();
}

export function requireUser(req, res, next) {
  if (req.user) return next();
  res.status(401).json({ error: 'Prijavite se.' });
}

// compares in constant time, so the key can't be guessed by measuring response times
const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// the admin account, or the ADMIN_KEY header (for scripts)
export function requireAdmin(req, res, next) {
  if (req.user?.role === 'admin') return next();
  const key = req.get('x-admin-key');
  if (config.adminKey && key && same(key, config.adminKey)) return next();
  res.status(req.user ? 403 : 401).json({ error: 'Samo za administratora.' });
}

// what the website may see of a user (never the password hash)
export const publicUser = u =>
  u && { id: String(u._id), email: u.email, role: u.role, name: u.name || '', phone: u.phone || '', address: u.address || '', city: u.city || '' };
