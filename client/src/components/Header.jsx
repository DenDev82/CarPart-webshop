import { useState } from 'react';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { SHOP, waLink, telLink } from '../data/shop.js';
import { go, href } from '../router.js';
import { NAV } from '../data/nav.js';

export default function Header({ page, q = '' }) {
  const [text, setText] = useState(q);
  const [open, setOpen] = useState(false);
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
          <a className="btn btn-yellow hide-md" href={waLink('Pozdrav, trebam dio za auto:')}>
            <Icon name="chat" /> Pošalji upit
          </a>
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
