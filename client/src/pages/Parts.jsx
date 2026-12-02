import { useEffect, useState } from 'react';
import { getParts } from '../api.js';
import Icon from '../components/Icon.jsx';
import PartCard from '../components/PartCard.jsx';
import { CATEGORIES } from '../data/categories.js';
import { waLink } from '../data/shop.js';
import { href } from '../router.js';

// "Svi dijelovi": the shop's own parts, with category filter and search (?q= & ?kat=)
export default function Parts({ params }) {
  const q = params.q || '';
  const kat = params.kat || '';
  // the answer remembers which search it belongs to; while it doesn't match, we're loading
  const key = q + '|' + kat;
  const [res, setRes] = useState({ key: null, parts: [], error: '' });
  const loading = res.key !== key;
  const { parts, error } = res;

  useEffect(() => {
    getParts({ q, cat: kat })
      .then(list => setRes({ key, parts: list, error: '' }))
      .catch(e => setRes({ key, parts: [], error: e.message }));
  }, [key, q, kat]);

  const catName = CATEGORIES.find(c => c.key === kat)?.name || kat;
  const title = q ? `Rezultati za „${q}“` : catName || 'Svi dijelovi';

  return (
    <div className="wrap page with-side">
      <aside className="side">
        <h4>Kategorije</h4>
        <a href={href('dijelovi', { q })} className={!kat ? 'active' : ''}>Sve kategorije</a>
        {CATEGORIES.filter(c => !c.page).map(c => (
          <a key={c.key} href={href('dijelovi', { q, kat: c.key })} className={kat === c.key ? 'active' : ''}>
            <Icon name={c.icon} size={18} /> {c.name}
          </a>
        ))}
      </aside>

      <section>
        <div className="crumbs"><a href="/">Početna</a> / Svi dijelovi{catName && ` / ${catName}`}</div>
        <div className="section-head">
          <h1 className="page-title">{title}</h1>
          {!loading && <span className="muted">{parts.length} {parts.length === 1 ? 'dio' : 'dijelova'} u ponudi</span>}
        </div>
        {(q || kat) && (
          <div className="active-filters">
            {q && <a href={href('dijelovi', { kat })} className="pill">Pretraga: {q} <Icon name="close" size={14} /></a>}
            {kat && <a href={href('dijelovi', { q })} className="pill">{catName} <Icon name="close" size={14} /></a>}
          </div>
        )}

        {error && <p className="error">{error}</p>}
        {loading ? (
          <div className="loading"><span className="spinner" /> Tražim…</div>
        ) : (
          <div className="grid">
            {parts.map(p => <PartCard key={p._id} part={p} />)}
            {parts.length === 0 && !error && (
              <div className="empty">
                <Icon name="search" size={34} />
                <h3>Trenutno nemamo taj dio u ponudi</h3>
                <p>Pošaljite upit i javit ćemo vam cijenu i rok isporuke.</p>
                <a className="btn btn-blue" href={waLink(`Pozdrav, tražim: ${q || catName}`)}>
                  <Icon name="chat" /> Pošalji upit
                </a>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
