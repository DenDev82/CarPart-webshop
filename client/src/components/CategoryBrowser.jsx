import { useEffect, useMemo, useRef, useState } from 'react';
import { getPartsByOem, getPartsByVehicle } from '../api.js';
import { useCatalog } from '../useCatalog.js';
import { groupParts, normText, normNo, PART_GROUPS } from '../data/partGroups.js';
import { load, save } from '../storage.js';
import Icon from './Icon.jsx';
import Placeholder from './Placeholder.jsx';
import PartRow from './PartRow.jsx';
import VehicleSideNav from './VehicleSideNav.jsx';

// The shop's own parts that match the vehicle's OEM numbers, indexed by normalized number.
function useShopMatches(numbers) {
  const key = numbers.join('\n');
  const [res, setRes] = useState({ key: '', parts: [] });

  useEffect(() => {
    if (!key) return;
    let current = true;
    getPartsByOem(key.split('\n'))
      .then(parts => current && setRes({ key, parts }))
      .catch(() => current && setRes({ key, parts: [] }));
    return () => { current = false; };
  }, [key]);

  const ready = res.key === key;
  return useMemo(() => {
    const index = new Map();
    for (const p of ready ? res.parts : []) {
      for (const n of [...(p.oem || []), ...(p.cross || []), p.partNo]) {
        const k = normNo(n);
        if (!index.has(k)) index.set(k, []);
        if (!index.get(k).includes(p)) index.get(k).push(p);
      }
    }
    return { index, loading: Boolean(key) && !ready };
  }, [ready, res.parts, key]);
}

// parts with this car in their "fits" list (added in the admin panel)
function useAddedParts(vehicleId) {
  const [res, setRes] = useState({ vehicleId: null, parts: [] });
  useEffect(() => {
    if (!vehicleId) return;
    let current = true;
    getPartsByVehicle(vehicleId)
      .then(parts => current && setRes({ vehicleId, parts }))
      .catch(() => current && setRes({ vehicleId, parts: [] }));
    return () => { current = false; };
  }, [vehicleId]);
  return res.vehicleId === vehicleId ? res.parts : [];
}

// Parts for the chosen vehicle.
//  1) main categories as cards
//  2) one category open: categories + part types on the left, the parts list on the right
// The parent renders this with key={vehicleId}, so choosing another vehicle starts fresh.
export default function CategoryBrowser({ vehicleId, vehicleLabel, onPickOem }) {
  const products = useCatalog('products', { vehicleId }, Boolean(vehicleId));
  const added = useAddedParts(vehicleId); // parts the admin added for exactly this car

  // the catalog's groups, plus groups that only have admin-added parts
  const groups = useMemo(() => {
    const list = groupParts(products.data);
    for (const g of PART_GROUPS) {
      if (!list.some(x => x.key === g.key) && added.some(p => p.group === g.key)) list.push({ ...g, products: [] });
    }
    return list;
  }, [products.data, added]);

  // the open category is remembered for this car, so a page reload brings you back to it
  const [remembered] = useState(() => {
    const r = load('kategorija', {});
    return r.vehicleId === vehicleId ? r : {};
  });
  const [openKey, setOpenKey] = useState(typeof remembered.openKey === 'string' ? remembered.openKey : null); // null = cards
  const [productId, setProductId] = useState(remembered.productId ?? null); // selected part type (null = whole category)
  const [filter, setFilter] = useState('');
  const [oemWanted, setOemWanted] = useState(Boolean(remembered.openKey)); // OEM numbers load the first time a category opens
  const top = useRef(null);

  useEffect(() => {
    if (vehicleId) save('kategorija', { vehicleId, openKey, productId });
  }, [vehicleId, openKey, productId]);

  const oem = useCatalog('oem', { vehicleId }, oemWanted && Boolean(vehicleId));
  const oemMap = useMemo(() => new Map(oem.data.map(o => [normText(o.product), o.numbers])), [oem.data]);
  const allNumbers = useMemo(() => [...new Set(oem.data.flatMap(o => o.numbers))].slice(0, 300), [oem.data]);
  const shop = useShopMatches(allNumbers);

  const scrollUp = () => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const openCategory = (key, id = null) => {
    setOpenKey(key);
    setProductId(id);
    setFilter('');
    setOemWanted(true);
    scrollUp();
  };

  const backToCards = () => {
    setOpenKey(null);
    setProductId(null);
    setFilter('');
    scrollUp();
  };

  if (!vehicleId) return null;

  const f = normText(filter);
  const open = groups.find(g => g.key === openKey);
  const product = open?.products.find(p => p.id === productId);

  // the rows on the right: our matching parts first, then part types to ask about
  const buildRows = list => {
    const ours = new Map();
    const ask = [];
    for (const p of list) {
      const numbers = oemMap.get(normText(p.name)) || [];
      let found = false;
      for (const n of numbers) {
        for (const part of shop.index.get(normNo(n)) || []) {
          found = true;
          const row = ours.get(part._id) || { part, numbers: [] };
          if (!row.numbers.includes(n)) row.numbers.push(n);
          ours.set(part._id, row);
        }
      }
      if (!found) ask.push({ product: p, numbers });
    }
    // parts the admin added for this car: the whole category, or the ones named like the chosen part type
    const pname = product && normText(product.name);
    for (const part of added) {
      if (part.group !== open.key) continue;
      const n = normText(part.name);
      if (pname && !n.includes(pname) && !pname.includes(n)) continue;
      if (f && !n.includes(f)) continue;
      if (!ours.has(part._id)) ours.set(part._id, { part, numbers: part.oem || [] });
    }
    const rank = r => (r.part.stock > 0 ? 0 : 1) + (r.part.price > 0 ? 0 : 2);
    return { ours: [...ours.values()].sort((a, b) => rank(a) - rank(b)), ask };
  };

  const listProducts = open
    ? (product ? [product] : open.products).filter(p => !f || normText(p.name).includes(f))
    : [];
  const rows = open ? buildRows(listProducts) : null;
  const found = !open && f
    ? groups.flatMap(g => g.products.filter(p => normText(p.name).includes(f)).map(p => ({ ...p, group: g })))
    : [];

  return (
    <section className="browser" ref={top}>
      <div className="section-head">
        <h2>Dijelovi za {vehicleLabel || 'odabrano vozilo'}</h2>
        <div className="mini-search">
          <Icon name="search" size={18} />
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Traži dio, npr. pločice" />
        </div>
      </div>

      {products.loading && <div className="loading"><span className="spinner" /> Učitavam dijelove… (prvi put može potrajati)</div>}
      {products.error && <p className="error">{products.error}</p>}

      {open ? (
        <div className="vlayout">
          <VehicleSideNav groups={groups} openKey={openKey} productId={productId} onSelect={openCategory} />

          <div className="vlist">
            <div className="crumbs">
              <button className="link" onClick={backToCards}>Sve kategorije</button>
              {' / '}
              {product ? <button className="link" onClick={() => setProductId(null)}>{open.name}</button> : open.name}
              {product && ` / ${product.name}`}
            </div>
            <div className="vlist-head">
              <h3>{product ? product.name : open.name}</h3>
              {product && (
                <button className="pill" onClick={() => setProductId(null)}>
                  Cijela kategorija <Icon name="close" size={14} />
                </button>
              )}
            </div>

            {(oem.loading || shop.loading) && (
              <div className="loading"><span className="spinner" /> Tražim OEM brojeve i dijelove u ponudi…</div>
            )}
            {oem.error && <p className="muted small">OEM brojevi trenutno nisu dostupni. Pošaljite upit i provjerit ćemo za vas.</p>}

            {rows.ours.length > 0 && (
              <>
                <h4 className="vlist-sub"><Icon name="check" size={18} /> Imamo u ponudi ({rows.ours.length})</h4>
                {rows.ours.map(r => (
                  <PartRow key={r.part._id} part={r.part} numbers={r.numbers} icon={open.icon} vehicle={vehicleLabel} onPickOem={onPickOem} />
                ))}
              </>
            )}

            {rows.ask.length > 0 && (
              <>
                <h4 className="vlist-sub"><Icon name="chat" size={18} /> Po narudžbi – pošaljite upit ({rows.ask.length})</h4>
                {rows.ask.map(r => (
                  <PartRow key={r.product.id} product={r.product} numbers={r.numbers} icon={open.icon} vehicle={vehicleLabel} onPickOem={onPickOem} />
                ))}
              </>
            )}

            {!rows.ours.length && !rows.ask.length && <p className="muted">Nema dijelova koji sadrže „{filter}“.</p>}
          </div>
        </div>
      ) : f ? (
        // searching from the cards view: matching part types from every category
        <div className="found">
          {found.length === 0 && <p className="muted">Nema dijelova koji sadrže „{filter}“.</p>}
          <div className="chips flat">
            {found.map(p => (
              <button key={p.id} className="chip" onClick={() => openCategory(p.group.key, p.id)}>
                {p.name} <span className="chip-group">{p.group.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="pg-grid">
          {groups.map(g => (
            <article key={g.key} className="pg-card">
              <div className="pg-top">
                <div className="pg-text">
                  <h3>{g.name}</h3>
                  <ul>
                    {g.products.slice(0, 4).map(p => (
                      <li key={p.id}>
                        <button className="pg-link" onClick={() => openCategory(g.key, p.id)}>{p.name}</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <Placeholder img={g.img} icon={g.icon} label={g.name} className="pg-img" />
              </div>
              <div className="pg-foot">
                <span className="muted small">
                  {g.products.length} {g.products.length === 1 ? 'dio' : 'dijelova'}
                  {added.some(p => p.group === g.key) && <b className="ok"> · imamo u ponudi</b>}
                </span>
                <button className="btn btn-outline" onClick={() => openCategory(g.key)}>Pogledaj više</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
