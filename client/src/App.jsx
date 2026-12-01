import { useEffect, useState } from 'react';
import { getParts } from './api.js';
import VehicleSelector from './components/VehicleSelector.jsx';
import PartCard from './components/PartCard.jsx';

export default function App() {
  const [q, setQ] = useState('');
  const [vehicle, setVehicle] = useState({ make: '', model: '', engine: '' });
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);

  // fetch parts whenever the search or vehicle changes (waits 250 ms while typing)
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      getParts({ q, ...vehicle })
        .then(setParts)
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [q, vehicle]);

  return (
    <>
      <header className="top">
        <div className="wrap"><b className="logo">AUTODIJELOVI.ba</b></div>
      </header>

      <main className="wrap">
        <h1>Pronađi dio za svoj auto</h1>
        <p className="muted">Odaberi marku, model i motor, ili upiši OEM broj sa starog dijela.</p>

        <input
          className="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="OEM broj, npr. 03L115562"
        />

        <VehicleSelector value={vehicle} onChange={setVehicle} />

        <p className="muted">{loading ? 'Učitavam…' : parts.length + ' rezultata'}</p>

        <div className="grid">
          {parts.map(p => <PartCard key={p._id} part={p} />)}
          {!loading && parts.length === 0 && (
            <div className="empty">Nema rezultata. Probaj kraći dio broja ili drugi motor.</div>
          )}
        </div>
      </main>
    </>
  );
}