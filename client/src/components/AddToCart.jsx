import Icon from './Icon.jsx';
import { cart, useCart } from '../cart.js';

// "U korpu" button for a part or tire that has a price. Shows how many are already in the cart.
export default function AddToCart({ kind, thing, qty = 1, className = '' }) {
  const items = useCart();
  const line = items.find(i => i.kind === kind && i.id === String(thing._id));
  return (
    <button className={'btn btn-sm btn-yellow ' + className} onClick={() => cart.add(kind, thing, qty)}>
      <Icon name={line ? 'check' : 'cart'} size={18} /> {line ? `U korpi (${line.qty})` : 'U korpu'}
    </button>
  );
}
