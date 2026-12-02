import { useEffect, useRef } from 'react';
import Icon from '../components/Icon.jsx';
import VehiclePicker from '../components/VehiclePicker.jsx';
import CategoryBrowser from '../components/CategoryBrowser.jsx';
import CategoryTiles from '../components/CategoryTiles.jsx';
import { BRANDS } from '../data/categories.js';
import { waLink } from '../data/shop.js';
import { go, href } from '../router.js';

const PERKS = [
  ['truck', 'Brza dostava', 'Šaljemo širom BiH, 1–2 radna dana'],
  ['cash', 'Plaćanje pouzećem', 'Platite tek kad preuzmete paket'],
  ['shield', 'Provjera po OEM broju', 'Svaki dio provjerimo prije slanja'],
  ['wrench', 'Stručni savjet', 'Pomognemo da nađete pravi dio'],
];

const STEPS = [
  ['Odaberite vozilo', 'Proizvođač, model i motor, ili upišite broj dijela.'],
  ['Pošaljite upit', 'Jednim klikom na WhatsApp, sa svim podacima o dijelu.'],
  ['Preuzmite dio', 'Dostava na adresu ili preuzimanje u radnji.'],
];

// simple car outline for the hero (placeholder art)
function HeroCar() {
  return (
    <svg className="hero-car" viewBox="0 0 400 140" aria-hidden="true">
      <path d="M18 104c0-16 6-24 30-28l64-8c22-20 52-34 92-34h50c30 0 54 14 78 32l40 8c14 3 20 12 20 24v6H18Z" />
      <path className="win" d="M124 68c18-15 42-24 76-24h20v24Zm110 0V44h24c22 0 40 10 56 24Z" />
      <circle cx="98" cy="108" r="22" /><circle cx="98" cy="108" r="9" className="hub" />
      <circle cx="312" cy="108" r="22" /><circle cx="312" cy="108" r="9" className="hub" />
    </svg>
  );
}

export default function Home({ vehicle, setVehicle, clearVehicle }) {
  const results = useRef(null);

  // when an engine is chosen, scroll down to its parts
  // (not for the car remembered from the last visit: the page shouldn't jump on load)
  const shownId = useRef(vehicle.vehicleId);
  useEffect(() => {
    if (vehicle.vehicleId && vehicle.vehicleId !== shownId.current) {
      results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    shownId.current = vehicle.vehicleId;
  }, [vehicle.vehicleId]);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <span className="eyebrow">Autodijelovi za evropska i azijska vozila</span>
            <h1>
              Pravi dio za vaš auto, <mark>bez nagađanja.</mark>
            </h1>
            <p>
              Odaberite vozilo i pregledajte dijelove po kategorijama, ili potražite po broju dijela i
              OEM broju. Nemamo li dio na stanju, javimo vam cijenu u najkraćem roku.
            </p>
            <div className="hero-badges">
              <span><Icon name="shield" size={18} /> OEM provjera</span>
              <span><Icon name="cash" size={18} /> Pouzeće</span>
              <span><Icon name="truck" size={18} /> Cijela BiH</span>
            </div>
            <HeroCar />
          </div>

          <div className="hero-card">
            <h2><Icon name="car" /> Pronađi dijelove za svoje vozilo</h2>
            <VehiclePicker value={vehicle} onChange={setVehicle} />
            {vehicle.vehicleId && (
              <p className="saved-car">
                <Icon name="check" size={18} /> Zapamtili smo vaše vozilo.
                <button className="link" onClick={clearVehicle}>Odaberi drugo</button>
              </p>
            )}
            <p className="muted small">
              Ne znate tačan motor? <a href={href('vin')}>Pošaljite broj šasije (VIN)</a> i mi ćemo pronaći dio.
            </p>
          </div>
        </div>
      </section>

      <section className="perks">
        <div className="wrap perks-in">
          {PERKS.map(([icon, title, text]) => (
            <div key={title} className="perk">
              <span className="perk-icon"><Icon name={icon} size={26} /></span>
              <div><b>{title}</b><span>{text}</span></div>
            </div>
          ))}
        </div>
      </section>

      <div ref={results} className="wrap scroll-target">
        <CategoryBrowser key={vehicle.vehicleId} vehicleId={vehicle.vehicleId} vehicleLabel={vehicle.label} onPickOem={n => go('dijelovi', { q: n })} />
      </div>

      <section className="wrap section">
        <div className="section-head">
          <h2>Popularne kategorije</h2>
          <a className="more" href={href('kategorije')}>Sve kategorije <Icon name="arrow" size={18} /></a>
        </div>
        <CategoryTiles limit={8} />
      </section>

      <section className="wrap section promos">
        <a className="promo promo-yellow" href={waLink('Pozdrav, ne mogu pronaći dio. Moje vozilo je: ')}>
          <span className="promo-tag">Upit za dio</span>
          <h3>Ne možete pronaći dio?</h3>
          <p>Pošaljite nam broj šasije ili sliku starog dijela na WhatsApp. Javljamo cijenu i rok isporuke.</p>
          <span className="btn btn-navy">Pošalji upit <Icon name="arrow" size={18} /></span>
        </a>
        <a className="promo promo-navy" href={href('dijelovi', { kat: 'Filteri' })}>
          <span className="promo-tag">Servis</span>
          <h3>Sve za mali servis</h3>
          <p>Filteri ulja, zraka, goriva i kabine od provjerenih proizvođača, za vaš tačan motor.</p>
          <span className="btn btn-yellow">Pogledaj filtere <Icon name="arrow" size={18} /></span>
        </a>
      </section>

      <section className="steps-band">
        <div className="wrap">
          <h2>Kako naručiti</h2>
          <ol className="steps">
            {STEPS.map(([t, d]) => (
              <li key={t}><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head"><h2>Dijelovi za marke</h2></div>
        <div className="brands">
          {BRANDS.map(b => <span key={b}>{b}</span>)}
        </div>
      </section>
    </>
  );
}
