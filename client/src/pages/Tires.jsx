import { useEffect, useMemo, useState } from 'react';
import { getTires, getTireSizes } from '../api.js';
import Icon from '../components/Icon.jsx';
import Placeholder from '../components/Placeholder.jsx';
import { PageHead } from './InfoPages.jsx';
import { go } from '../router.js';
import { waLink } from '../data/shop.js';
import { load, save } from '../storage.js';
import { SEASONS, WIDTHS, PROFILES, RIMS, seasonOf, sizeLabel } from '../data/tires.js';

// "Gume": the shop's tires, by size (?w=205&p=55&r=16), season (?s=zimske) and brand (?b=Sava)
export default function Tires({ params }) {
  const { w = '', p = '', r = '', s = '', b = '' } = params;
  const hasSize = Boolean(w || p || r);
  const set = changes => go('gume', { w, p, r, s, b, ...changes }, { keepScroll: true });

  // remember the last full size searched, to offer it next time
  const [lastSize] = useState(() => load('gume', null));
  useEffect(() => {
    if (w && p && r) save('gume', { w, p, r });
  }, [w, p, r]);

  const [sizes, setSizes] = useState([]);
  useEffect(() => {
    getTireSizes().then(setSizes).catch(() => {});
  }, []);

  // the answer remembers which size it belongs to; while it doesn't match, we're loading
  const key = `${w}|${p}|${r}`;
  const [res, setRes] = useState({ key: null, tires: [], error: '' });
  const loading = res.key !== key;
  useEffect(() => {
    getTires({ w, p, r })
      .then(tires => setRes({ key, tires, error: '' }))
      .catch(e => setRes({ key, tires: [], error: e.message }));
  }, [key, w, p, r]);

  // season and brand are filtered here, so every option can show how many tires it has
  const bySeason = res.tires.filter(t => !b || t.brand === b);
  const shown = bySeason.filter(t => !s || t.season === s);
  const brands = useMemo(() => {
    const count = new Map();
    for (const t of res.tires.filter(t => !s || t.season === s)) count.set(t.brand, (count.get(t.brand) || 0) + 1);
    return [...count].filter(([name]) => name).sort((a, c) => a[0].localeCompare(c[0]));
  }, [res.tires, s]);
  const rank = t => (t.stock > 0 ? 0 : 1) + (t.price > 0 ? 0 : 2);
  const sorted = [...shown].sort((a, c) => rank(a) - rank(c) || a.price - c.price);

  const sizeText = [w || '…', '/', p || '…', ' R', r || '…'].join('');
  const title = hasSize ? `Gume ${sizeText}` : 'Sve gume';
  const askMsg = `Pozdrav, tražim gume ${hasSize ? sizeText : '(dimenzija: )'}${s ? ', ' + seasonOf(s).name.toLowerCase() : ''}. Koliko komada: 4`;

  const pick = (label, value, list, k) => (
    <label className="tire-field">
      <span>{label}</span>
      <select value={value} onChange={e => set({ [k]: e.target.value })}>
        <option value="">Sve</option>
        {list.map(v => <option key={v} value={v}>{v}</option>)}
      </select>
    </label>
  );

  return (
    <>
      <PageHead title="Gume" text="Ljetne, zimske i cjelogodišnje gume za putnička vozila. Odaberite dimenziju i sezonu." />
      <div className="wrap page">
        <div className="tire-search">
          <div className="tire-size">
            {pick('Širina', w, WIDTHS, 'w')}
            <b className="tire-sep">/</b>
            {pick('Visina', p, PROFILES, 'p')}
            <b className="tire-sep">R</b>
            {pick('Promjer', r, RIMS, 'r')}
            {hasSize && <button className="link" onClick={() => set({ w: '', p: '', r: '' })}>Poništi</button>}
          </div>
          <p className="tire-help">
            <Icon name="tire" size={18} /> Dimenziju pročitajte na boku gume: <b className="mono">205/55 R16 91V</b> znači
            širina 205, visina 55, promjer 16 inča.
          </p>
          {(sizes.length > 0 || (lastSize && !hasSize)) && (
            <div className="chips">
              {lastSize && !hasSize && (
                <button className="chip on" onClick={() => set(lastSize)}>
                  Zadnja pretraga: {sizeLabel({ width: lastSize.w, profile: lastSize.p, rim: lastSize.r })}
                </button>
              )}
              {sizes.slice(0, 12).map(z => (
                <button
                  key={sizeLabel(z)}
                  className={'chip' + (String(z.width) === w && String(z.profile) === p && String(z.rim) === r ? ' on' : '')}
                  onClick={() => set({ w: String(z.width), p: String(z.profile), r: String(z.rim) })}
                >
                  {sizeLabel(z)} <span className="chip-group">{z.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="with-side">
          <aside className="side tire-side">
            <h4>Sezona</h4>
            <button className={!s ? 'active' : ''} onClick={() => set({ s: '' })}>
              <Icon name="tire" size={18} /> Sve sezone <span className="count">{bySeason.length}</span>
            </button>
            {SEASONS.map(x => (
              <button key={x.key} className={s === x.key ? 'active' : ''} onClick={() => set({ s: x.key })}>
                <Icon name={x.icon} size={18} /> {x.name}
                <span className="count">{bySeason.filter(t => t.season === x.key).length}</span>
              </button>
            ))}
            {brands.length > 0 && (
              <>
                <h4>Proizvođač</h4>
                <button className={!b ? 'active' : ''} onClick={() => set({ b: '' })}>Svi proizvođači</button>
                {brands.map(([name, n]) => (
                  <button key={name} className={b === name ? 'active' : ''} onClick={() => set({ b: name })}>
                    {name} <span className="count">{n}</span>
                  </button>
                ))}
              </>
            )}
          </aside>

          <section className="vlist">
            <div className="section-head">
              <h2>{title}</h2>
              {!loading && <span className="muted">{sorted.length} guma u ponudi</span>}
            </div>
            {(s || b) && (
              <div className="active-filters">
                {s && <button className="pill" onClick={() => set({ s: '' })}>{seasonOf(s).name} <Icon name="close" size={14} /></button>}
                {b && <button className="pill" onClick={() => set({ b: '' })}>{b} <Icon name="close" size={14} /></button>}
              </div>
            )}

            {res.error && <p className="error">{res.error}</p>}
            {loading ? (
              <div className="loading"><span className="spinner" /> Tražim gume…</div>
            ) : sorted.length ? (
              sorted.map(t => <TireRow key={t._id || t.code} tire={t} />)
            ) : (
              <div className="empty">
                <Icon name="tire" size={34} />
                <h3>{hasSize ? 'Ovu dimenziju trenutno nemamo online' : 'Gume uskoro u online ponudi'}</h3>
                <p>Pošaljite dimenziju i sezonu, javimo vam cijenu i rok isporuke.</p>
                <a className="btn btn-blue" href={waLink(askMsg)}><Icon name="chat" /> Pošalji upit</a>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function TireRow({ tire }) {
  const [qty, setQty] = useState(4);
  const season = seasonOf(tire.season);
  const size = `${sizeLabel(tire)}${tire.load || tire.speed ? ` ${tire.load || ''}${tire.speed || ''}` : ''}`;
  const name = [tire.brand, tire.model].filter(Boolean).join(' ');
  const hasPrice = tire.price > 0;
  const inStock = tire.stock > 0;
  const msg = hasPrice
    ? `Pozdrav, želim naručiti ${qty} kom: ${name} ${size} (${season.name}), ${tire.price.toFixed(2)} KM/kom. Plaćanje pouzećem.`
    : `Pozdrav, zanima me cijena: ${qty} kom ${name} ${size} (${season.name}).`;
  const label = [tire.fuel && `Potrošnja ${tire.fuel}`, tire.wet && `Mokro ${tire.wet}`, tire.noise && `Buka ${tire.noise} dB`].filter(Boolean);

  return (
    <article className="prow">
      <Placeholder img={tire.img} icon="tire" label={name} className="prow-img" />
      <div className="prow-info">
        <span className="card-brand">{tire.brand}</span>
        <h3>{tire.model || 'Guma'}</h3>
        <p className="prow-meta">
          <span>Dimenzija: <b className="mono">{size}</b></span>
          <span className={'season-tag ' + season.key}><Icon name={season.icon} size={15} /> {season.name}</span>
        </p>
        {(tire.xl || tire.runflat || label.length > 0) && (
          <p className="prow-meta tire-tags">
            {tire.xl && <span className="tag">XL</span>}
            {tire.runflat && <span className="tag">Run Flat</span>}
            {label.length > 0 && <span>EU oznaka: {label.join(' · ')}</span>}
          </p>
        )}
      </div>
      <div className="prow-buy">
        <span className={'stock-tag ' + (inStock ? 'in' : 'out')}>{inStock ? 'Na stanju' : 'Na upit'}</span>
        <div className="price">
          {hasPrice ? <>{tire.price.toFixed(2)} <small>KM/kom</small></> : <span className="price-ask">Upit za cijenu</span>}
        </div>
        {hasPrice && <span className="muted small">{qty} kom: <b>{(tire.price * qty).toFixed(2)} KM</b></span>}
        <div className="qty-buy">
          <select value={qty} onChange={e => setQty(Number(e.target.value))} aria-label="Količina">
            {[1, 2, 4].map(n => <option key={n} value={n}>{n} kom</option>)}
          </select>
          <a className={'btn btn-sm ' + (hasPrice ? 'btn-yellow' : 'btn-blue')} href={waLink(msg)}>
            <Icon name="chat" size={18} /> {hasPrice ? 'Kupi' : 'Upit'}
          </a>
        </div>
      </div>
    </article>
  );
}
