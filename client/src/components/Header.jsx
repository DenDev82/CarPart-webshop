import { useState } from 'react';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { SHOP, waLink, telLink } from '../data/shop.js';
import { go, href } from '../router.js';
import { NAV } from '../data/nav.js';
import { useCart, cartCount } from '../cart.js';
import { useSession } from '../session.js';

export default function Header({ page, q = '' }) {
  const [text, setText] = useState(q);
  const [open, setOpen] = useState(false);
  const count = cartCount(useCart());
  const { user } = useSession();
  // (App gives the header a new "key" on every page change, which resets the
  //  search box and closes the mobile menu)

  const submit = e => {
    e.preventDefault();
    go('dijelovi', { q: text.trim() });
  };

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="wrap topbar-in">
          <span><Icon name="truck" size={16} /> Dostava širom BiH</span>
          <span className="hide-sm"><Icon name="cash" size={16} /> Plaćanje pouzećem</span>
          <span className="hide-sm"><Icon name="clock" size={16} /> {SHOP.hours[0][0]}: {SHOP.hours[0][1]}</span>
          <a href={telLink} className="push"><Icon name="phone" size={16} /> {SHOP.phone}</a>
        </div>
      </div>

      <div className="mainbar">
        <div className="wrap mainbar-in">
          <Logo />
          <form className="searchbar" onSubmit={submit} role="search">
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Traži po nazivu, broju dijela ili OEM broju…"
              aria-label="Pretraga dijelova"
            />
            <button type="submit" aria-label="Traži">
              <Icon name="search" /> <span className="hide-sm">Traži</span>
            </button>
          </form>
          <a className="btn btn-yellow hide-lg" href={waLink('Pozdrav, trebam dio za auto:')}>
            <Icon name="chat" /> Pošalji upit
          </a>
          <div className="head-actions">
            {user?.role === 'admin' && (
              <a className={'head-icon hide-sm' + (page === 'admin' ? ' active' : '')} href={href('admin')}>
                <Icon name="box" /> <span>Admin</span>
              </a>
            )}
            <a className={'head-icon' + (page === 'racun' ? ' active' : '')} href={href('racun')}>
              <Icon name="user" /> <span>{user ? 'Moj račun' : 'Prijava'}</span>
            </a>
            <a className={'head-icon' + (page === 'korpa' ? ' active' : '')} href={href('korpa')} aria-label={`Korpa, ${count} artikala`}>
              <span className="cart-icon">
                <Icon name="cart" />
                {count > 0 && <b className="badge">{count}</b>}
              </span>
              <span>Korpa</span>
            </a>
          </div>
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Meni" aria-expanded={open}>
            <Icon name={open ? 'close' : 'menu'} size={26} />
          </button>
        </div>
      </div>

      <nav className={'nav' + (open ? ' open' : '')}>
        <div className="wrap nav-in">
          {NAV.map(([p, label]) => (
            <a key={p} href={href(p)} className={page === p ? 'active' : ''}>
              {label}
            </a>
          ))}
          <a className={'nav-cta' + (page === 'vin' ? ' active' : '')} href={href('vin')}>
            <Icon name="vin" size={18} /> Pretraži po broju šasije (VIN)
          </a>
        </div>
      </nav>
    </header>
  );
}
