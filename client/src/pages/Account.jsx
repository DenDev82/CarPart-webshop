import { useEffect, useState } from 'react';
import { login, register, logout, saveProfile, getMyOrders } from '../api.js';
import { useSession, setUser } from '../session.js';
import Icon from '../components/Icon.jsx';
import { PageHead } from './InfoPages.jsx';
import { go, href } from '../router.js';
import { STATUS, dateText } from '../data/orders.js';

// "Moj račun": log in / register, or (logged in) your details and orders.  ?nazad=narudzba returns there after login
export default function Account({ params }) {
  const { user, ready } = useSession();
  return (
    <>
      <PageHead title={user ? 'Moj račun' : 'Prijava'} />
      <div className="wrap page">
        {!ready ? (
          <div className="loading"><span className="spinner" /> Učitavam…</div>
        ) : user ? (
          <Profile key={user.id} user={user} />
        ) : (
          <LoginForms back={params.nazad} />
        )}
      </div>
    </>
  );
}

function LoginForms({ back }) {
  const [mode, setMode] = useState('prijava');
  const [f, setF] = useState({ email: '', password: '', name: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isNew = mode === 'registracija';

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const u = isNew ? await register(f) : await login(f.email, f.password);
      setUser(u);
      if (back === 'narudzba' || back === 'korpa') go(back);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const field = (k, label, props) => (
    <label className="field">
      <span>{label}</span>
      <input value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} {...props} />
    </label>
  );

  return (
    <form className="auth-box" onSubmit={submit}>
      <div className="tabs">
        <button type="button" className={!isNew ? 'on' : ''} onClick={() => setMode('prijava')}>Prijava</button>
        <button type="button" className={isNew ? 'on' : ''} onClick={() => setMode('registracija')}>Novi račun</button>
      </div>
      {field('email', 'Email', { type: 'email', required: true, autoComplete: 'email', maxLength: 120 })}
      {field('password', 'Lozinka', {
        type: 'password', required: true, minLength: isNew ? 8 : undefined, maxLength: 200,
        autoComplete: isNew ? 'new-password' : 'current-password',
      })}
      {isNew && (
        <>
          <p className="muted small">Najmanje 8 znakova.</p>
          {field('name', 'Ime i prezime', { maxLength: 80, autoComplete: 'name' })}
          {field('phone', 'Telefon', { type: 'tel', maxLength: 30, autoComplete: 'tel' })}
        </>
      )}
      {error && <p className="error small">{error}</p>}
      <button className="btn btn-yellow" disabled={busy}>{busy ? 'Šaljem…' : isNew ? 'Napravi račun' : 'Prijavi se'}</button>
      <p className="muted small">Za narudžbu račun nije obavezan. Sa računom se podaci za dostavu popunjavaju sami i vidite svoje narudžbe.</p>
    </form>
  );
}

function Profile({ user }) {
  const [f, setF] = useState({ name: user.name, phone: user.phone, address: user.address, city: user.city });
  const [saved, setSaved] = useState('');
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    getMyOrders().then(setOrders).catch(() => setOrders([]));
  }, []);

  const save = async e => {
    e.preventDefault();
    try {
      setUser(await saveProfile(f));
      setSaved('Spremljeno.');
    } catch (err) {
      setSaved(err.message);
    }
  };
  const out = async () => {
    await logout().catch(() => {});
    setUser(null);
    go('');
  };
  const field = (k, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={f[k]} onChange={e => { setF({ ...f, [k]: e.target.value }); setSaved(''); }} {...props} />
    </label>
  );

  return (
    <div className="account">
      <div className="account-side">
        <form className="auth-box" onSubmit={save}>
          <h3><Icon name="user" /> {user.email}</h3>
          {user.role === 'admin' && <a className="btn btn-blue" href={href('admin')}><Icon name="box" /> Admin panel</a>}
          {field('name', 'Ime i prezime', { maxLength: 80 })}
          {field('phone', 'Telefon', { type: 'tel', maxLength: 30 })}
          {field('address', 'Adresa', { maxLength: 120 })}
          {field('city', 'Grad i poštanski broj', { maxLength: 60 })}
          <button className="btn btn-yellow">Spremi podatke</button>
          {saved && <p className="muted small">{saved}</p>}
        </form>
        <button className="link" onClick={out}><Icon name="logout" size={16} /> Odjava</button>
      </div>

      <section>
        <h2 className="account-title">Moje narudžbe</h2>
        {orders === null ? (
          <div className="loading"><span className="spinner" /> Učitavam…</div>
        ) : orders.length === 0 ? (
          <p className="muted">Još nemate narudžbi.</p>
        ) : (
          orders.map(o => (
            <article key={o._id} className="order">
              <div className="order-head">
                <b className="mono">{o.number}</b>
                <span className="muted small">{dateText(o.createdAt)}</span>
                <span className={'status ' + o.status}>{STATUS[o.status]}</span>
                <b className="order-total">{o.total.toFixed(2)} KM</b>
              </div>
              <ul className="order-items">
                {o.items.map((i, n) => <li key={n}>{i.qty} × {i.name} <span className="muted">({i.price.toFixed(2)} KM)</span></li>)}
              </ul>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
