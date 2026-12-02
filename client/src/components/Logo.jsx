import { SHOP } from '../data/shop.js';

export default function Logo({ light = true }) {
  return (
    <a href="#/" className={'logo' + (light ? ' light' : '')} aria-label={SHOP.name + ' – početna'}>
      <span className="logo-mark">AMS</span>
      <span className="logo-text">
        Autodijelovi
        <small>dijelovi za sva vozila</small>
      </span>
    </a>
  );
}
