import { useCatalog } from '../useCatalog.js';

const POPULAR = [
  'VW', 'VOLKSWAGEN', 'AUDI', 'BMW', 'MERCEDES-BENZ', 'OPEL', 'SKODA', 'SEAT', 'FORD',
  'RENAULT', 'PEUGEOT', 'CITROEN', 'FIAT', 'TOYOTA', 'HYUNDAI', 'KIA', 'DACIA', 'MAZDA',
  'NISSAN', 'HONDA', 'VOLVO', 'ALFA ROMEO', 'SUZUKI', 'MITSUBISHI',
];
const year = d => (d ? d.slice(0, 4) : '');

export default function VehiclePicker({ value, onChange }) {
  const { manufacturerId, modelId, vehicleId } = value;
  const makes = useCatalog('manufacturers', {});
  const models = useCatalog('models', { manufacturerId }, Boolean(manufacturerId));
  const engines = useCatalog('engines', { modelId }, Boolean(modelId));
  const error = makes.error || models.error || engines.error;

  const popular = makes.data.filter(m => POPULAR.includes(m.name.toUpperCase()));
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
          <option value="">{makes.loading ? 'Učitavam…' : 'Odaberi proizvođača'}</option>
          {popular.length > 0 && (
            <optgroup label="Popularne marke">
              {popular.map(m => <option key={'p' + m.id} value={m.id}>{m.name}</option>)}
            </optgroup>
          )}
          <optgroup label="Sve marke">
            {makes.data.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </optgroup>
        </select>

        <select
          value={modelId}
          disabled={!manufacturerId}
          onChange={e => onChange({ manufacturerId, modelId: e.target.value, vehicleId: '' })}
          aria-label="Model"
        >
          <option value="">{models.loading ? 'Učitavam…' : 'Odaberi model'}</option>
          {models.data.map(m => (
            <option key={m.id} value={m.id}>
              {m.name} ({year(m.from)}–{year(m.to) || '…'})
            </option>
          ))}
        </select>

        <select
          value={vehicleId}
          disabled={!modelId}
          onChange={e => {
            // a readable name for the chosen car, e.g. "VW Golf VI 1.6 TDI 77 kW"
            const make = makes.data.find(m => String(m.id) === String(manufacturerId));
            const model = models.data.find(m => String(m.id) === String(modelId));
            const engine = engines.data.find(x => String(x.id) === e.target.value);
            const label = [make?.name, model?.name, engine?.name, engine?.kw && `${engine.kw} kW`]
              .filter(Boolean)
              .join(' ');
            onChange({
              manufacturerId, modelId, vehicleId: e.target.value, label,
              makeName: make?.name || '', modelName: model?.name || '', engineName: engine ? engineLabel(engine) : '',
            });
          }}
          aria-label="Motor"
        >
          <option value="">{engines.loading ? 'Učitavam…' : 'Odaberi motor'}</option>
          {engines.data.map(e => <option key={e.id} value={e.id}>{engineLabel(e)}</option>)}
        </select>
      </div>
      {error && <p className="error">Greška: {error}</p>}
    </div>
  );
}
