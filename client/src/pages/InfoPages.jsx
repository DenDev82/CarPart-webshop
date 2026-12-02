import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import CategoryTiles from '../components/CategoryTiles.jsx';
import { SHOP, waLink, telLink } from '../data/shop.js';

export function PageHead({ title, text }) {
  return (
    <section className="page-hero">
      <div className="wrap">
        <div className="crumbs light"><a href="#/">Početna</a> / {title}</div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}

export function Categories() {
  return (
    <>
      <PageHead title="Kategorije" text="Odaberite kategoriju da vidite dijelove koje imamo u ponudi." />
      <div className="wrap page"><CategoryTiles /></div>
    </>
  );
}

// TODO: replace with the shop's real story
export function About() {
  return (
    <>
      <PageHead title="O nama" text={`${SHOP.name}: autodijelovi za evropska i azijska vozila.`} />
      <div className="wrap page about">
        <div className="about-text">
          <h2>Ko smo mi</h2>
          <p>
            {SHOP.name} je radnja autodijelova koja kupcima pomaže da brzo pronađu pravi dio za svoje
            vozilo. Dijelove provjeravamo po OEM broju proizvođača vozila, tako da dobijete dio koji
            odgovara vašem motoru, a ne „sličan“.
          </p>
          <p>
            Radimo sa provjerenim proizvođačima dijelova i nudimo dostavu širom Bosne i Hercegovine
            uz plaćanje pouzećem. Ako dio nemamo na stanju, nabavimo ga i javimo vam tačnu cijenu i rok.
          </p>
          <a className="btn btn-blue" href={waLink('Pozdrav,')}><Icon name="chat" /> Kontaktirajte nas</a>
        </div>
        <div className="about-facts">
          {[
            ['shield', 'Provjera po OEM broju', 'Prije svakog slanja'],
            ['truck', 'Dostava', 'Širom Bosne i Hercegovine'],
            ['cash', 'Plaćanje pouzećem', 'Bez plaćanja unaprijed'],
            ['wrench', 'Savjet', 'Pomažemo pri odabiru dijela'],
          ].map(([icon, t, d]) => (
            <div key={t} className="fact">
              <Icon name={icon} size={28} />
              <b>{t}</b>
              <span>{d}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// TODO: confirm delivery times, payment and return rules with the shop
const FAQ = [
  ['Kako da znam da dio odgovara mom autu?', 'Odaberite proizvođača, model i motor na početnoj stranici. Ako niste sigurni, pošaljite nam broj šasije (VIN) sa saobraćajne dozvole i mi ćemo provjeriti dio prije slanja.'],
  ['Šta znači „Upit za cijenu“?', 'Taj dio trenutno nemamo na stanju, ali ga možemo nabaviti. Pošaljite upit i javit ćemo vam cijenu i rok isporuke.'],
  ['Šta je OEM broj?', 'To je originalni broj dijela koji koristi proizvođač vozila (npr. VW, Audi). Po njemu se najsigurnije pronalazi odgovarajući zamjenski dio.'],
  ['Kako mogu platiti?', 'Pouzećem prilikom preuzimanja paketa, ili gotovinom u radnji.'],
  ['Koliko traje dostava?', 'Dijelove na stanju šaljemo isti ili sljedeći radni dan. Dostava širom BiH obično traje 1–2 radna dana.'],
  ['Mogu li vratiti dio?', 'Neugrađen dio u originalnom pakovanju možete vratiti u roku od 14 dana. Javite nam se prije slanja.'],
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHead title="Česta pitanja" text="Odgovori na pitanja koja najčešće dobijamo." />
      <div className="wrap page narrow">
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={'faq-item' + (open === i ? ' open' : '')}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                {q} <span className="faq-sign">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <p>{a}</p>}
            </div>
          ))}
        </div>
        <div className="faq-more">
          <b>Niste pronašli odgovor?</b>
          <a className="btn btn-yellow" href={waLink('Pozdrav, imam pitanje:')}><Icon name="chat" /> Pitajte nas</a>
        </div>
      </div>
    </>
  );
}

export function Contact() {
  const [f, setF] = useState({ name: '', car: '', vin: '', part: '' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const message =
    `Pozdrav, ja sam ${f.name || '—'}.\nVozilo: ${f.car || '—'}\nBroj šasije: ${f.vin || '—'}\nTrebam: ${f.part || '—'}`;

  return (
    <>
      <PageHead title="Kontakt" text="Pozovite nas, pišite na WhatsApp ili svratite u radnju." />
      <div className="wrap page contact">
        <div className="contact-cards">
          <a className="ccard" href={telLink}><Icon name="phone" size={26} /><b>Telefon</b><span>{SHOP.phone}</span></a>
          <a className="ccard wa" href={waLink('Pozdrav,')}><Icon name="chat" size={26} /><b>WhatsApp</b><span>Najbrži odgovor</span></a>
          <a className="ccard" href={'mailto:' + SHOP.email}><Icon name="mail" size={26} /><b>Email</b><span>{SHOP.email}</span></a>
          <div className="ccard"><Icon name="pin" size={26} /><b>Adresa</b><span>{SHOP.address}</span></div>
        </div>

        <div className="contact-grid">
          <form className="inquiry" onSubmit={e => { e.preventDefault(); window.open(waLink(message), '_blank'); }}>
            <h2>Upit za dio</h2>
            <p className="muted small">Popunite polja i poruka će se otvoriti u WhatsAppu.</p>
            <label>Ime<input value={f.name} onChange={set('name')} placeholder="Vaše ime" /></label>
            <label>Vozilo<input value={f.car} onChange={set('car')} placeholder="npr. VW Golf 6 2.0 TDI 2010" /></label>
            <label>Broj šasije (VIN)<input value={f.vin} onChange={set('vin')} placeholder="17 znakova, sa saobraćajne" /></label>
            <label>Koji dio trebate?<textarea rows="3" value={f.part} onChange={set('part')} placeholder="npr. set kvačila sa zamajcem" /></label>
            <button className="btn btn-blue" type="submit"><Icon name="chat" /> Pošalji na WhatsApp</button>
          </form>

          <div>
            <div className="hours-card">
              <h3><Icon name="clock" /> Radno vrijeme</h3>
              {SHOP.hours.map(([d, h]) => (
                <div key={d} className="hours-row"><span>{d}</span><b>{h}</b></div>
              ))}
            </div>
            <div className="map-ph" role="img" aria-label="Mapa">
              <Icon name="pin" size={36} />
              <span>Ovdje ide Google mapa radnje</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
