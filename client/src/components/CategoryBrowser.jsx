import { useEffect, useState } from 'react';
import { cat } from '../api.js';
import Icon from './Icon.jsx';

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
    <section className="browser">
      <div className="section-head">
        <h2>Dijelovi za odabrano vozilo</h2>
        <div className="mini-search">
          <Icon name="search" size={18} />
          <input
            value={filter}
            onChange={e => setFilter(e.target.value)}
            placeholder="Filtriraj, npr. filter ulja"
          />
        </div>
      </div>

      {loading && <div className="loading"><span className="spinner" /> Učitavam kategorije… (prvi put može potrajati)</div>}
      {error && <p className="error">{error}</p>}

      {selected && (
        <div className="panel">
          <div className="panel-head">
            <b>{selected.name}</b>
            <button className="link" onClick={() => setSelected(null)}>Zatvori</button>
          </div>
          {oemLoading && <p className="muted">Učitavam OEM brojeve…</p>}
          {!oemLoading && oem && numbers.length === 0 && (
            <p className="muted">Nema OEM brojeva za ovaj dio u katalogu.</p>
          )}
          <div className="codes">
            {numbers.map(n => (
              <button key={n} className="plate btn-plate" title="Traži u našoj ponudi" onClick={() => onPickOem(n)}>
                {n}
              </button>
            ))}
          </div>
          {numbers.length > 0 && (
            <p className="muted small">Klikni na broj da vidiš imamo li taj dio u ponudi.</p>
          )}
        </div>
      )}

      <div className="groups">
        {shown.map(g => (
          <details key={g.id} className="group" open={Boolean(f)}>
            <summary>
              {g.name} <span className="count">{g.products.length}</span>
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
      </div>
    </section>
  );
}
