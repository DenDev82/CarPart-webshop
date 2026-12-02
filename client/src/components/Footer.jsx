import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { NAV } from '../data/nav.js';
import { SHOP, waLink, telLink } from '../data/shop.js';
import { href } from '../router.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p className="footer-text">
            Autodijelovi za evropska i azijska vozila. Provjeravamo svaki dio po OEM broju prije
            slanja.
          </p>
        </div>
        <div>
          <h4>Navigacija</h4>
          <a href="#/">Početna</a>
          {NAV.map(([p, label]) => <a key={p} href={href(p)}>{label}</a>)}
        </div>
        <div>
          <h4>Kontakt</h4>
          <a href={telLink}><Icon name="phone" size={16} /> {SHOP.phone}</a>
          <a href={waLink('Pozdrav,')}><Icon name="chat" size={16} /> WhatsApp</a>
          <a href={'mailto:' + SHOP.email}><Icon name="mail" size={16} /> {SHOP.email}</a>
          <span><Icon name="pin" size={16} /> {SHOP.address}</span>
        </div>
        <div>
          <h4>Radno vrijeme</h4>
          {SHOP.hours.map(([d, h]) => (
            <span key={d} className="hours-row"><span>{d}</span><b>{h}</b></span>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap">© {new Date().getFullYear()} {SHOP.name}. Sva prava zadržana.</div>
      </div>
    </footer>
  );
}
