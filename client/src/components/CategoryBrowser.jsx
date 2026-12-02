import { useMemo, useRef, useState } from 'react';
import { cat } from '../api.js';
import { useCatalog } from '../useCatalog.js';
import { groupParts, normText } from '../data/partGroups.js';
import Icon from './Icon.jsx';
import Placeholder from './Placeholder.jsx';

// Parts for the chosen vehicle, sorted into main categories (cards).
// "Pogledaj više" opens one category with all its parts; clicking a part shows its OEM numbers.
// The parent renders this with key={vehicleId}, so choosing another vehicle starts fresh.
export default function CategoryBrowser({ vehicleId, onPickOem }) {
  const products = useCatalog('products', { vehicleId }, Boolean(vehicleId));
  const groups = useMemo(() => groupParts(products.data), [products.data]);

  const [openKey, setOpenKey] = useState(null); // which category is open (null = all cards)
  const [selected, setSelected] = useState(null); // the clicked part
  const [filter, setFilter] = useState('');
  const [oem, setOem] = useState(null);
  const [oemLoading, setOemLoading] = useState(false);
  const [oemError, setOemError] = useState('');
  const top = useRef(null);

  const scrollUp = () => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const openGroup = (key, part = null) => {
    setOpenKey(key);
    setFilter('');
    if (part) pick(part);
    else setSelected(null);
    scrollUp();
  };

  // OEM numbers are loaded once per vehicle (2 API calls at most), only when a part is clicked
  const pick = async part => {
    setSelected(part);
    if (oem) return; // already loaded (or already failed): don't ask again
    setOemLoading(true);
    try {
      setOem(await cat('oem', { vehicleId }));
    } catch (e) {
      setOemError('OEM brojevi trenutno nisu dostupni: ' + e.message);
      setOem([]);
    } finally {
      setOemLoading(false);
    }
  };

  if (!vehicleId) return null;

  const open = groups.find(g => g.key === openKey);
  const f = normText(filter);
  const found = f ? groups.flatMap(g => g.products.filter(p => normText(p.name).includes(f)).map(p => ({ ...p, group: g }))) : [];
  const numbers =
    selected && oem
      ? oem.find(o => normText(o.product) === normText(selected.name))?.numbers || []
      : [];

  // the open category's parts, sub-grouped by the catalog's own category name
  const subs = open
    ? [...open.products.reduce((m, p) => m.set(p.sub, [...(m.get(p.sub) || []), p]), new Map())]
    : [];

  return (
    <section className="browser" ref={top}>
      <div className="section-head">
        {open ? (
          <div className="crumb-head">
            <button className="back" onClick={() => { setOpenKey(null); setSelected(null); scrollUp(); }}>
              <Icon name="arrow" size={18} className="flip" /> Sve kategorije
            </button>
            <h2>{open.name}</h2>
          </div>
        ) : (
          <h2>Dijelovi za odabrano vozilo</h2>
        )}
        <div className="mini-search">
          <Icon name="search" size={18} />
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Traži dio, npr. pločice" />
        </div>
      </div>

      {products.loading && <div className="loading"><span className="spinner" /> Učitavam dijelove… (prvi put može potrajati)</div>}
      {(products.error || oemError) && <p className="error">{products.error || oemError}</p>}

      {selected && (
        <div className="panel">
          <div className="panel-head">
            <b>{selected.name}</b>
            <button className="link" onClick={() => setSelected(null)}>Zatvori</button>
          </div>
          {oemLoading && <p className="muted">Učitavam OEM brojeve…</p>}
          {!oemLoading && oem && numbers.length === 0 && (
            <p className="muted">Nema OEM brojeva za ovaj dio u katalogu. Pošaljite upit i provjerit ćemo za vas.</p>
          )}
          <div className="codes">
            {numbers.map(n => (
              <button key={n} className="plate btn-plate" title="Traži u našoj ponudi" onClick={() => onPickOem(n)}>{n}</button>
            ))}
          </div>
          {numbers.length > 0 && <p className="muted small">Klikni na broj da vidiš imamo li taj dio u ponudi.</p>}
        </div>
      )}

      {f ? (
        // searching: matching parts from all categories
        <div className="found">
          {found.length === 0 && <p className="muted">Nema dijelova koji sadrže „{filter}“.</p>}
          <div className="chips flat">
            {found.map(p => (
              <button key={p.id} className={'chip' + (selected?.id === p.id ? ' on' : '')} onClick={() => pick(p)}>
                {p.name} <span className="chip-group">{p.group.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : open ? (
        // one category: all its parts
        <div className="subgroups">
          {subs.map(([sub, list]) => (
            <div key={sub} className="subgroup">
              <h4>{sub}</h4>
              <div className="chips flat">
                {list.map(p => (
                  <button key={p.id} className={'chip' + (selected?.id === p.id ? ' on' : '')} onClick={() => pick(p)}>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // all categories as cards
        <div className="pg-grid">
          {groups.map(g => (
            <article key={g.key} className="pg-card">
              <div className="pg-top">
                <div className="pg-text">
                  <h3>{g.name}</h3>
                  <ul>
                    {g.products.slice(0, 4).map(p => (
                      <li key={p.id}>
                        <button className="pg-link" onClick={() => openGroup(g.key, p)}>{p.name}</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <Placeholder img={g.img} icon={g.icon} label={g.name} className="pg-img" />
              </div>
              <div className="pg-foot">
                <span className="muted small">{g.products.length} {g.products.length === 1 ? 'dio' : 'dijelova'}</span>
                <button className="btn btn-outline" onClick={() => openGroup(g.key)}>Pogledaj više</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
