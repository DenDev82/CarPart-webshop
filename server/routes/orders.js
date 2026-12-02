import { safeRouter } from '../services/safeRouter.js';
import crypto from 'crypto';
import { Order } from '../models/Order.js';
import { priceCart } from '../services/pricing.js';
import { createLimiter } from '../services/rateLimit.js';
import { text } from '../services/text.js';

const router = safeRouter();

// the cart with current prices (the cart page and checkout show these)
router.post('/cart/quote', async (req, res) => {
  res.json(await priceCart(req.body?.items));
});

// against fake orders: 10 per hour per visitor
const takeOrder = createLimiter({ max: 10, windowMs: 60 * 60 * 1000, message: 'Previše narudžbi. Pozovite nas telefonom.' });

const orderNumber = () => {
  const d = new Date();
  const day = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `AMS-${day}-${crypto.randomInt(1000, 10000)}`;
};

// place an order (cash on delivery; card payments with Monri come later)
router.post('/orders', async (req, res) => {
  try {
    takeOrder(req.ip);
  } catch (e) {
    return res.status(429).json({ error: e.message });
  }
  const b = req.body || {};
  const customer = {
    name: text(b.customer?.name, 80),
    phone: text(b.customer?.phone, 30),
    email: text(b.customer?.email, 120),
    address: text(b.customer?.address, 120),
    city: text(b.customer?.city, 60),
    note: text(b.customer?.note, 500),
  };
  if (!customer.name || !customer.address || !customer.city) return res.status(400).json({ error: 'Unesite ime, adresu i grad.' });
  if (!/^[+\d][\d\s/-]{5,}$/.test(customer.phone)) return res.status(400).json({ error: 'Unesite ispravan broj telefona.' });

  const { lines, total, missing } = await priceCart(b.items);
  if (!lines.length) return res.status(400).json({ error: 'Korpa je prazna.' });
  // a price changed or a part was removed since the cart was shown: show the new cart first
  if (missing.length || (typeof b.total === 'number' && Math.abs(b.total - total) > 0.001)) {
    return res.status(409).json({ error: 'Cijene ili ponuda su se promijenile. Provjerite korpu.', lines, total, missing });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const order = await Order.create({
        number: orderNumber(),
        user: req.user?._id,
        customer,
        items: lines.map(({ kind, ref, name, brand, partNo, price, qty }) => ({ kind, ref, name, brand, partNo, price, qty })),
        total,
        payment: 'pouzece',
      });
      return res.status(201).json({ number: order.number, total: order.total });
    } catch (e) {
      if (e.code !== 11000) throw e; // 11000 = that order number already exists: try another
    }
  }
  res.status(500).json({ error: 'Narudžba nije spremljena, pokušajte ponovo.' });
});

export default router;
