import { safeRouter } from '../services/safeRouter.js';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { hashPassword, checkPassword, setLoginCookie, clearLoginCookie, requireUser, publicUser } from '../services/auth.js';
import { createLimiter } from '../services/rateLimit.js';
import { text } from '../services/text.js';

const router = safeRouter();

// against password guessing: 10 tries per 15 minutes per visitor
const takeTry = createLimiter({ max: 10, windowMs: 15 * 60 * 1000, message: 'Previše pokušaja. Pokušajte za 15 minuta.' });
const limited = (req, res, next) => {
  try {
    takeTry(req.ip);
    next();
  } catch (e) {
    res.status(429).json({ error: e.message });
  }
};

const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const profile = b => ({
  name: text(b.name, 80),
  phone: text(b.phone, 30),
  address: text(b.address, 120),
  city: text(b.city, 60),
});

router.post('/register', limited, async (req, res) => {
  const b = req.body || {};
  const email = text(b.email, 120).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  if (!emailOk(email)) return res.status(400).json({ error: 'Unesite ispravan email.' });
  if (password.length < 8 || password.length > 200) return res.status(400).json({ error: 'Lozinka mora imati najmanje 8 znakova.' });
  if (await User.findOne({ email })) return res.status(409).json({ error: 'Račun s ovim emailom već postoji. Prijavite se.' });

  // every new account is a customer; the admin is made with: npm run make-admin -- email
  const user = await User.create({ email, passHash: hashPassword(password), role: 'kupac', ...profile(b) });
  setLoginCookie(res, user._id);
  res.status(201).json(publicUser(user));
});

router.post('/login', limited, async (req, res) => {
  const b = req.body || {};
  const email = text(b.email, 120).toLowerCase();
  const password = typeof b.password === 'string' ? b.password.slice(0, 200) : '';
  const user = email ? await User.findOne({ email }).lean() : null;
  // the same answer for "no such email" and "wrong password"
  if (!user || !checkPassword(password, user.passHash)) return res.status(401).json({ error: 'Pogrešan email ili lozinka.' });
  setLoginCookie(res, user._id);
  res.json(publicUser(user));
});

router.post('/logout', (req, res) => {
  clearLoginCookie(res);
  res.json({ ok: true });
});

// who is logged in (null when nobody)
router.get('/me', (req, res) => res.json(publicUser(req.user) || null));

// change name, phone, address (used to prefill the checkout)
router.put('/me', requireUser, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { $set: profile(req.body || {}) }, { new: true }).lean();
  res.json(publicUser(user));
});

// the logged-in customer's orders
router.get('/orders', requireUser, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean());
});

export default router;
