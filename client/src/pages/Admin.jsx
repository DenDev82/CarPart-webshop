import { useEffect, useState } from 'react';
import { admin } from '../api.js';
import { useSession } from '../session.js';
import Icon from '../components/Icon.jsx';
import VehiclePicker from '../components/VehiclePicker.jsx';
import { PageHead } from './InfoPages.jsx';
import { STATUS, dateText } from '../data/orders.js';
import { PART_GROUPS, GROUP_TILE } from '../data/partGroups.js';
import { go, href } from '../router.js';

// Admin panel: ?tab=dijelovi (parts) or ?tab=narudzbe (orders)
export default function Admin({ params }) {
  const { user, ready } = useSession();
  const tab = params.tab === 'narudzbe' ? 'narudzbe' : 'dijelovi';

  if (!ready) return <div className="wrap page"><div className="loading"><span className="spinner" /> Učitavam…</div></div>;
  if (user?.role !== 'admin') {
    return (
      <>
        <PageHead title="Admin" />
        <div className="wrap page narrow">
          <div className="empty">
            <Icon name="user" size={34} />
            <h3>Samo za administratora</h3>
            <p>{user ? 'Ovaj račun nema administratorska prava.' : 'Prijavite se administratorskim računom.'}</p>
            {!user && <a className="btn btn-blue" href={href('racun')}>Prijava</a>}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title="Admin panel" />
      <div className="wrap page">
        <div className="tabs wide">
          <button className={tab === 'dijelovi' ? 'on' : ''} onClick={() => go('admin', { tab: 'dijelovi' })}><Icon name="wrench" size={18} /> Dijelovi</button>
          <button className={tab === 'narudzbe' ? 'on' : ''} onClick={() => go('admin', { tab: 'narudzbe' })}><Icon name="box" size={18} /> Narudžbe</button>
        </div>
        {tab === 'dijelovi' ? <PartsAdmin /> : <OrdersAdmin />}
      </div>
    </>
  );
}

const groupName = key => PART_GROUPS.find(g => g.key === key)?.name || '—';

// ---------- parts ----------
function PartsAdmin() {
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0); // +1 = load the list again
  const [res, setRes] = useState({ key: null, parts: [], error: '' });
  const [editing, setEditing] = useState(null); // a part, 'new', or null
  const key = `${search}|${version}`;

  useEffect(() => {
    admin
      .parts(search)
      .then(parts => setRes({ key, parts, error: '' }))
      .catch(e => setRes({ key, parts: [], error: e.message }));
  }, [key, search]);

  const reload = () => setVersion(v => v + 1);
  const remove = async p => {
    if (!window.confirm(`Obrisati „${p.name}“ (${p.partNo})?`)) return;
    try {
      await admin.deletePart(p._id);
      reload();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      {editing ? (
        <PartForm
          key={editing === 'new' ? 'new' : editing._id}
          part={editing === 'new' ? null : editing}
          onDone={changed => { setEditing(null); if (changed) reload(); }}
        />
      ) : (
        <div className="admin-bar">
          <form className="mini-search" onSubmit={e => { e.preventDefault(); setSearch(q.trim()); }}>
            <Icon name="search" size={18} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Traži po nazivu, broju, OEM…" />
          </form>
          <button className="btn btn-yellow" onClick={() => setEditing('new')}><Icon name="plus" size={18} /> Dodaj novi dio</button>
        </div>
      )}

      {res.error && <p className="error">{res.error}</p>}
      {res.key !== key ? (
        <div className="loading"><span className="spinner" /> Učitavam…</div>
      ) : res.parts.length === 0 ? (
        <p className="muted">{search ? 'Ništa nije pronađeno.' : 'Još nema dijelova. Dodajte prvi.'}</p>
      ) : (
        <div className="admin-list">
          <p className="muted small">{res.parts.length} {search ? 'pronađeno' : 'zadnje mijenjanih'} (najviše 200)</p>
          {res.parts.map(p => <PartLine key={p._id + p.updatedAt} part={p} onEdit={() => { setEditing(p); window.scrollTo({ top: 0 }); }} onDelete={() => remove(p)} />)}
        </div>
      )}
    </div>
  );
}

// one part in the list: price and stock can be changed right here
function PartLine({ part, onEdit, onDelete }) {
  const [price, setPrice] = useState(String(part.price || ''));
  const [inStock, setInStock] = useState(part.stock > 0);
  const [state, setState] = useState(''); // '', 'saving', 'saved', or an error
  const [saved, setSaved] = useState({ price: part.price || 0, inStock: part.stock > 0 }); // what the database has
  const priceNumber = Number(String(price).replace(',', '.')) || 0;
  const changed = priceNumber !== saved.price || inStock !== saved.inStock;

  const save = async () => {
    setState('saving');
    try {
      await admin.savePart(part._id, { price: priceNumber, inStock });
      setSaved({ price: priceNumber, inStock });
      setState('saved');
    } catch (e) {
      setState(e.message);
    }
  };
  const fits = part.fits || [];

  return (
    <article className="admin-part">
      <div className="ap-info">
        <b>{part.name}</b>
        <span className="muted small">
          {[part.brand, `Br. ${part.partNo}`, groupName(part.group)].filter(Boolean).join(' · ')}
        </span>
        {part.oem?.length > 0 && <span className="small mono">OEM: {part.oem.slice(0, 3).join(', ')}{part.oem.length > 3 ? ' …' : ''}</span>}
        <span className="muted small">
          <Icon name="car" size={14} /> {fits.length ? fits.slice(0, 2).map(f => [f.make, f.model, f.engine].filter(Boolean).join(' ')).join('; ') + (fits.length > 2 ? ` i još ${fits.length - 2}` : '') : 'sva vozila / nije odabrano'}
        </span>
      </div>
      <label className="ap-price">
        <input value={price} onChange={e => { setPrice(e.target.value); setState(''); }} inputMode="decimal" aria-label="Cijena" /> KM
      </label>
      <label className="check">
        <input type="checkbox" checked={inStock} onChange={e => { setInStock(e.target.checked); setState(''); }} /> Na stanju
      </label>
      <div className="ap-actions">
        {changed && <button className="btn btn-sm btn-yellow" onClick={save} disabled={state === 'saving'}>Spremi</button>}
        {state === 'saved' && !changed && <span className="ok small"><Icon name="check" size={16} /> Spremljeno</span>}
        {state && !['saving', 'saved'].includes(state) && <span className="error small">{state}</span>}
        <button className="icon-btn" onClick={onEdit} aria-label="Uredi"><Icon name="edit" size={18} /></button>
        <button className="icon-btn danger" onClick={onDelete} aria-label="Obriši"><Icon name="trash" size={18} /></button>
      </div>
    </article>
  );
}

// add a new part or change all fields of an existing one
function PartForm({ part, onDone }) {
  const [f, setF] = useState({
    name: part?.name || '',
    brand: part?.brand || '',
    partNo: part?.partNo || '',
    group: part?.group || '',
    oem: (part?.oem || []).join(', '),
    price: part?.price ? String(part.price) : '',
    inStock: part ? part.stock > 0 : true,
    img: part?.img || '',
  });
  const [fits, setFits] = useState(part?.fits || []);
  const [car, setCar] = useState({ manufacturerId: '', modelId: '', vehicleId: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF({ ...f, [k]: v });

  const addCar = () => {
    if (!car.vehicleId || fits.some(x => x.vehicleId === car.vehicleId)) return;
    setFits([...fits, {
      make: car.makeName, model: car.modelName, engine: car.engineName,
      manufacturerId: car.manufacturerId, modelId: car.modelId, vehicleId: car.vehicleId,
    }]);
    setCar({ manufacturerId: car.manufacturerId, modelId: car.modelId, vehicleId: '' }); // same model: easy to add another engine
  };

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const data = {
      ...f,
      price: Number(String(f.price).replace(',', '.')) || 0,
      category: GROUP_TILE[f.group] || '',
      fits,
    };
    try {
      if (part) await admin.savePart(part._id, data);
      else await admin.addPart(data);
      onDone(true);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const field = (k, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={f[k]} onChange={e => set(k, e.target.value)} {...props} />
    </label>
  );

  return (
    <form className="part-form" onSubmit={submit}>
      <h3>{part ? `Uredi: ${part.name}` : 'Novi dio'}</h3>

      <div className="pf-section">
        <h4>1. Vozila za koja dio odgovara</h4>
        <VehiclePicker value={car} onChange={setCar} />
        <button type="button" className="btn btn-sm btn-blue" onClick={addCar} disabled={!car.vehicleId}>
          <Icon name="plus" size={16} /> Dodaj ovo vozilo
        </button>
        {fits.length ? (
          <div className="chips flat">
            {fits.map(x => (
              <span key={x.vehicleId || x.make + x.model + x.engine} className="chip on">
                {[x.make, x.model, x.engine].filter(Boolean).join(' ')}
                <button type="button" onClick={() => setFits(fits.filter(y => y !== x))} aria-label="Ukloni vozilo"><Icon name="close" size={14} /></button>
              </span>
            ))}
          </div>
        ) : (
          <p className="muted small">Bez vozila dio se vidi samo u pretrazi i kategorijama (npr. ulja, univerzalni dijelovi).</p>
        )}
      </div>

      <div className="pf-section">
        <h4>2. Dio</h4>
        <div className="form-grid">
          <label className="field">
            <span>Kategorija *</span>
            <select value={f.group} onChange={e => set('group', e.target.value)} required>
              <option value="">Odaberi kategoriju</option>
              {PART_GROUPS.map(g => <option key={g.key} value={g.key}>{g.name}</option>)}
            </select>
          </label>
          {field('name', 'Naziv dijela *', { required: true, maxLength: 120, placeholder: 'npr. Kočione pločice prednje' })}
          {field('brand', 'Proizvođač', { maxLength: 60, placeholder: 'npr. Bosch, ATE, Mann' })}
          {field('partNo', 'Broj dijela (proizvođača)', { maxLength: 60, placeholder: 'prazno = napravi se sam' })}
        </div>
        <label className="field">
          <span>OEM brojevi (odvojeni zarezom)</span>
          <textarea rows={2} value={f.oem} onChange={e => set('oem', e.target.value)} placeholder="1K0698151, 5K0 698 151 A" />
        </label>
        <p className="muted small">Po OEM brojevima se dio automatski prikazuje i kod drugih vozila koja koriste isti dio.</p>
      </div>

      <div className="pf-section">
        <h4>3. Cijena i stanje</h4>
        <div className="form-grid">
          {field('price', 'Cijena (KM)', { inputMode: 'decimal', placeholder: '0 = upit za cijenu' })}
          {field('img', 'Link slike (nije obavezno)', { maxLength: 500, placeholder: 'https://…' })}
        </div>
        <label className="check">
          <input type="checkbox" checked={f.inStock} onChange={e => set('inStock', e.target.checked)} /> Na stanju
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      <div className="pf-actions">
        <button className="btn btn-yellow" disabled={busy}>{busy ? 'Spremam…' : part ? 'Spremi promjene' : 'Dodaj dio'}</button>
        <button type="button" className="btn btn-outline" onClick={() => onDone(false)}>Odustani</button>
      </div>
    </form>
  );
}

// ---------- orders ----------
function OrdersAdmin() {
  const [status, setStatus] = useState('');
  const [res, setRes] = useState({ key: null, orders: [], error: '' });
  useEffect(() => {
    admin
      .orders(status)
      .then(orders => setRes({ key: status, orders, error: '' }))
      .catch(e => setRes({ key: status, orders: [], error: e.message }));
  }, [status]);

  const change = async (o, s) => {
    try {
      const updated = await admin.setOrderStatus(o._id, s);
      setRes(r => ({ ...r, orders: r.orders.map(x => (x._id === o._id ? updated : x)) }));
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <div className="chips flat">
        <button className={'chip' + (!status ? ' on' : '')} onClick={() => setStatus('')}>Sve</button>
        {Object.entries(STATUS).map(([k, name]) => (
          <button key={k} className={'chip' + (status === k ? ' on' : '')} onClick={() => setStatus(k)}>{name}</button>
        ))}
      </div>
      {res.error && <p className="error">{res.error}</p>}
      {res.key !== status ? (
        <div className="loading"><span className="spinner" /> Učitavam…</div>
      ) : res.orders.length === 0 ? (
        <p className="muted">Nema narudžbi.</p>
      ) : (
        res.orders.map(o => (
          <article key={o._id} className="order">
            <div className="order-head">
              <b className="mono">{o.number}</b>
              <span className="muted small">{dateText(o.createdAt)} {new Date(o.createdAt).toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit' })}</span>
              <select className={'status ' + o.status} value={o.status} onChange={e => change(o, e.target.value)} aria-label="Status">
                {Object.entries(STATUS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
              </select>
              <b className="order-total">{o.total.toFixed(2)} KM</b>
            </div>
            <div className="order-body">
              <div className="small">
                <b>{o.customer.name}</b><br />
                <a href={'tel:' + o.customer.phone.replace(/[^\d+]/g, '')}>{o.customer.phone}</a>
                {o.customer.email && <> · {o.customer.email}</>}<br />
                {o.customer.address}, {o.customer.city}
                {o.customer.note && <p className="muted">Napomena: {o.customer.note}</p>}
                <p className="muted">{o.user ? 'Kupac s računom' : 'Bez računa'} · Pouzeće</p>
              </div>
              <ul className="order-items">
                {o.items.map((i, n) => (
                  <li key={n}>{i.qty} × {i.name} <span className="muted">{[i.brand, i.partNo].filter(Boolean).join(' · ')} · {i.price.toFixed(2)} KM</span></li>
                ))}
              </ul>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
