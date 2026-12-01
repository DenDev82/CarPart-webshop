import { useEffect, useState } from 'react';
import { getMakes, getModels, getEngines } from '../api.js';

export default function VehicleSelector({ value, onChange }) {
  const { make, model, engine } = value;
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [engines, setEngines] = useState([]);

  useEffect(() => { getMakes().then(setMakes); }, []);
  useEffect(() => { setModels([]); if (make) getModels(make).then(setModels); }, [make]);
  useEffect(() => { setEngines([]); if (make && model) getEngines(make, model).then(setEngines); }, [make, model]);

  return (
    <div className="filters">
      <select value={make} onChange={e => onChange({ make: e.target.value, model: '', engine: '' })}>
        <option value="">Sve marke</option>
        {makes.map(m => <option key={m}>{m}</option>)}
      </select>

      <select value={model} disabled={!make} onChange={e => onChange({ make, model: e.target.value, engine: '' })}>
        <option value="">Svi modeli</option>
        {models.map(m => <option key={m}>{m}</option>)}
      </select>

      <select value={engine} disabled={!model} onChange={e => onChange({ make, model, engine: e.target.value })}>
        <option value="">Svi motori</option>
        {engines.map(m => <option key={m}>{m}</option>)}
      </select>
    </div>
  );
}