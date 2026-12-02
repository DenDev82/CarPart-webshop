import { useEffect, useState } from 'react';
import { getParts } from './api.js';
import VehiclePicker from './components/VehiclePicker.jsx';
import CategoryBrowser from './components/CategoryBrowser.jsx';
import PartCard from './components/PartCard.jsx';

export default function App() {
  const [q, setQ] = useState('');
  const [vehicle, setVehicle] = useState({ manufacturerId: '', modelId: '', vehicleId: '' });
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);

  // direct search in YOUR shop (name, part number, OEM number)
  useEffect(() => {
    if (!q.trim()) { setParts([]); return; }
    setLoading(true);
    const t = setTimeout(() => {
      getParts({ q }).then(setParts).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const searching = q.trim().length > 0;

  return (
    <>
      <header className="top">
        <div className="wrap"><b className="logo">AUTODIJELOVI.ba</b></div>
      </header>

      <main className="wrap">
        <h1>Pronađi dio za svoj auto</h1>
        <p className="muted">Odaberi vozilo i kategoriju, ili upiši naziv ili OEM broj.</p>

        <input
          className="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Pretraga: naziv, broj dijela ili OEM broj"
        />

        {searching ? (
          <>
            <p className="muted">
              {loading ? 'Tražim…' : parts.length + ' rezultata u našoj ponudi'}{' '}
              <button className="link" onClick={() => setQ('')}>Nazad na katalog</button>
            </p>
            <div className="grid">
              {parts.map(p => <PartCard key={p._id} part={p} />)}
              {!loading && parts.length === 0 && (
                <div className="empty">Trenutno nemamo taj dio. Pošalji upit i javit ćemo ti cijenu.</div>
              )}
            </div>
          </>
        ) : (
          <>
            <VehiclePicker value={vehicle} onChange={setVehicle} />
            <CategoryBrowser vehicleId={vehicle.vehicleId} onPickOem={setQ} />
          </>
        )}
      </main>
    </>
  );
}