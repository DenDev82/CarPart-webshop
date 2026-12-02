import { useEffect, useState } from 'react';
import { cat } from '../api.js';

const POPULAR = [
  'VW', 'VOLKSWAGEN', 'AUDI', 'BMW', 'MERCEDES-BENZ', 'OPEL', 'SKODA', 'SEAT', 'FORD',
  'RENAULT', 'PEUGEOT', 'CITROEN', 'FIAT', 'TOYOTA', 'HYUNDAI', 'KIA', 'DACIA', 'MAZDA',
  'NISSAN', 'HONDA', 'VOLVO', 'ALFA ROMEO', 'SUZUKI', 'MITSUBISHI',
];
const year = d => (d ? d.slice(0, 4) : '');

export default function VehiclePicker({ value, onChange }) {
  const { manufacturerId, modelId, vehicleId } = value;
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [engines, setEngines] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const load = (what, promise, set) => {
    setBusy(what);
    setError('');
    promise.then(set).catch(e => setError(e.message)).finally(() => setBusy(''));
  };

  useEffect(() => { load('make', cat('manufacturers'), setMakes); }, []);

  useEffect(() => {
    setModels([]);
    if (manufacturerId) load('model', cat('models', { manufacturerId }), setModels);
  }, [manufacturerId]);

  useEffect(() => {
    setEngines([]);
    if (modelId) load('engine', cat('engines', { modelId }), setEngines);
  }, [modelId]);

  const popular = makes.filter(m => POPULAR.includes(m.name.toUpperCase()));
  const engineLabel = e =>
    [e.name, e.kw && `${e.kw} kW (${e.ps} KS)`, e.fuel, e.code, `${year(e.from)}–${year(e.to) || '…'}`]
      .filter(Boolean)
      .join(' · ');

  return (
    <div>
      <div className="filters">
        <select
          value={manufacturerId}
          onChange={e => onChange({ manufacturerId: e.target.value, modelId: '', vehicleId: '' })}
          aria-label="Proizvođač"
        >
          <option value="">{busy === 'make' ? 'Učitavam…' : 'Odaberi proizvođača'}</option>
          {popular.length > 0 && (
            <optgroup label="Popularne marke">
              {popular.map(m => <option key={'p' + m.id} value={m.id}>{m.name}</option>)}
            </optgroup>
          )}
          <optgroup label="Sve marke">
            {makes.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </optgroup>
        </select>

        <select
          value={modelId}
          disabled={!manufacturerId}
          onChange={e => onChange({ manufacturerId, modelId: e.target.value, vehicleId: '' })}
          aria-label="Model"
        >
          <option value="">{busy === 'model' ? 'Učitavam…' : 'Odaberi model'}</option>
          {models.map(m => (
            <option key={m.id} value={m.id}>
              {m.name} ({year(m.from)}–{year(m.to) || '…'})
            </option>
          ))}
        </select>

        <select
          value={vehicleId}
          disabled={!modelId}
          onChange={e => onChange({ manufacturerId, modelId, vehicleId: e.target.value })}
          aria-label="Motor"
        >
          <option value="">{busy === 'engine' ? 'Učitavam…' : 'Odaberi motor'}</option>
          {engines.map(e => <option key={e.id} value={e.id}>{engineLabel(e)}</option>)}
        </select>
      </div>
      {error && <p className="error">Greška: {error}</p>}
    </div>
  );
}