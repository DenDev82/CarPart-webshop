// The shopping cart, kept in this browser (survives reloads).
// Each line: { kind: 'part' | 'tire', id, qty, name, brand, partNo, price, img }
// name/price are only for showing; the server re-checks every price when ordering.
import { useSyncExternalStore } from 'react';
import { load, save } from './storage.js';

const readSaved = () => {
  const v = load('korpa', {});
  return Array.isArray(v.items) ? v.items.filter(i => i && i.id && (i.kind === 'part' || i.kind === 'tire')).slice(0, 50) : [];
};

let items = readSaved();
const listeners = new Set();
const set = next => {
  items = next;
  save('korpa', { items });
  listeners.forEach(fn => fn());
};

// another tab changed the cart: show the same
window.addEventListener('storage', e => {
  if (e.key === 'ams:korpa') {
    items = readSaved();
    listeners.forEach(fn => fn());
  }
});

export const cart = {
  add(kind, thing, qty = 1) {
    const id = String(thing._id);
    const line = items.find(i => i.kind === kind && i.id === id);
    if (line) return set(items.map(i => (i === line ? { ...i, qty: Math.min(99, i.qty + qty) } : i)));
    const name = kind === 'tire' ? [thing.brand, thing.model, `${thing.width}/${thing.profile} R${thing.rim}`].filter(Boolean).join(' ') : thing.name;
    set([...items, { kind, id, qty, name, brand: thing.brand || '', partNo: kind === 'tire' ? thing.code : thing.partNo, price: thing.price, img: thing.img || '' }]);
  },
  setQty(id, qty) {
    set(items.map(i => (i.id === id ? { ...i, qty: Math.min(99, Math.max(1, qty)) } : i)));
  },
  remove(id) {
    set(items.filter(i => i.id !== id));
  },
  clear() {
    set([]);
  },
  // the server's answer (/api/cart/quote): update names and prices, drop what is gone
  refresh(lines) {
    const byId = new Map(lines.map(l => [l.ref, l]));
    set(items.filter(i => byId.has(i.id)).map(i => ({ ...i, name: byId.get(i.id).name, price: byId.get(i.id).price })));
  },
};

const subscribe = fn => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const useCart = () => useSyncExternalStore(subscribe, () => items);
export const cartCount = list => list.reduce((s, i) => s + i.qty, 0);
export const cartTotal = list => Math.round(list.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
