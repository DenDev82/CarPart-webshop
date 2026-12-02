import { useEffect, useState } from 'react';
import { quoteCart } from './api.js';
import { cart } from './cart.js';

// asks the server for the current prices of everything in the cart, and updates the cart
export function useFreshPrices(items) {
  const key = items.map(i => `${i.kind}${i.id}:${i.qty}`).join(',');
  const [state, setState] = useState({ key: '', removed: 0 });
  useEffect(() => {
    if (!key) return;
    let current = true;
    const list = key.split(',').map(x => {
      const [kindId, qty] = x.split(':');
      return { kind: kindId.startsWith('tire') ? 'tire' : 'part', id: kindId.replace(/^(tire|part)/, ''), qty: Number(qty) };
    });
    quoteCart(list)
      .then(q => {
        if (!current) return;
        setState({ key, removed: q.missing.length });
        cart.refresh(q.lines);
      })
      .catch(() => current && setState({ key, removed: 0 }));
    return () => { current = false; };
  }, [key]);
  return { checking: Boolean(key) && state.key !== key, removed: state.removed };
}
