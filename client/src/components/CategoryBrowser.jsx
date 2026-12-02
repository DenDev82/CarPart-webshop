import { useEffect, useState } from 'react';
import { cat } from '../api.js';

export default function CategoryBrowser({ vehicleId, onPickOem }) {
  const [groups, setGroups] = useState([]);
  const [oem, setOem] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [oemLoading, setOemLoading] = useState(false);
  const [error, setError] = useState('');

  // new vehicle chosen: reset and load its categories and products
  useEffect(() => {
    setGroups([]); setOem(null); setSelected(null); setFilter(''); setError('');
    if (!vehicleId) return;
    setLoading(true);
    cat('products', { vehicleId })
      .then(setGroups)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [vehicleId]);

  // OEM numbers are loaded once per vehicle, only when you click a product
  const pick = async product => {
    setSelected(product);
    if (oem) return; // already loaded (or already failed), don't ask again
    setOemLoading(true);
    try {
      setOem(await cat('oem', { vehicleId }));
    } catch (e) {
      setError('OEM brojevi trenutno nisu dostupni: ' + e.message);
      setOem([]); // stops it from retrying on every click
    } finally {
      setOemLoading(false);
    }
  };

  const f = filter.trim().toLowerCase();
  const shown = groups
    .map(g => ({
      ...g,
      products: g.products.filter(
        p => !f || p.name.toLowerCase().includes(f) || g.name.toLowerCase().includes(f)
      ),
    }))
    .filter(g => g.products.length);

  const numbers =
    selected && oem
      ? oem.find(o => o.product.toLowerCase() === selected.name.toLowerCase())?.numbers || []
      : [];

  if (!vehicleId) return null;

  return (
    <section>
      <h2>Kategorije dijelova</h2>
      <input
        className="search small"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        placeholder="Filtriraj kategorije i dijelove, npr. filter"
      />
      {loading && <p className="muted">Učitavam kategorije… (prvi put može potrajati)</p>}
      {error && <p className="error">{error}</p>}

      {selected && (
        <div className="panel">
          <b>{selected.name}</b>
          {oemLoading && <p className="muted">Učitavam OEM brojeve…</p>}
          {!oemLoading && oem && numbers.length === 0 && (
            <p className="muted">Nema OEM brojeva za ovaj dio u katalogu.</p>
          )}
          <div className="codes">
            {numbers.map(n => (
              <button key={n} className="plate btn" title="Traži u našoj ponudi" onClick={() => onPickOem(n)}>
                {n}
              </button>
            ))}
          </div>
          {numbers.length > 0 && (
            <p className="muted">Klikni na broj da vidiš imamo li taj dio u ponudi.</p>
          )}
        </div>
      )}

      {shown.map(g => (
        <details key={g.id} className="group" open={Boolean(f)}>
          <summary>
            {g.name} <span className="muted">({g.products.length})</span>
          </summary>
          <div className="chips">
            {g.products.map(p => (
              <button
                key={p.id}
                className={'chip' + (selected?.id === p.id ? ' on' : '')}
                onClick={() => pick(p)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}