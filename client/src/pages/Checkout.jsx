import { useState } from 'react';
import { placeOrder, saveProfile } from '../api.js';
import { cart, useCart, cartTotal } from '../cart.js';
import { useSession, setUser } from '../session.js';
import { useFreshPrices } from '../useFreshPrices.js';
import Icon from '../components/Icon.jsx';
import { PageHead } from './InfoPages.jsx';
import { href } from '../router.js';
import { waLink } from '../data/shop.js';

export default function Checkout() {
  const items = useCart();
  const { user, ready } = useSession();
  const [done, setDone] = useState(null); // the placed order: { number, total }

  if (done) {
    return (
      <>
        <PageHead title="Narudžba primljena" />
        <div className="wrap page narrow">
          <div className="done-box">
            <Icon name="check" size={40} />
            <h2>Hvala! Vaša narudžba je primljena.</h2>
            <p>Broj narudžbe: <b className="mono">{done.number}</b> · Ukupno: <b>{done.total.toFixed(2)} KM</b></p>
            <p>Uskoro vas zovemo da potvrdimo narudžbu i cijenu dostave. Plaćate pri preuzimanju.</p>
            <div className="done-actions">
              <a className="btn btn-blue" href={waLink(`Pozdrav, poslao/la sam narudžbu ${done.number}.`)}><Icon name="chat" /> Javite nam se na WhatsApp</a>
              {user && <a className="btn btn-outline" href={href('racun')}>Moje narudžbe</a>}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title="Narudžba" />
      <div className="wrap page">
        {items.length === 0 ? (
          <div className="empty">
            <Icon name="cart" size={34} />
            <h3>Korpa je prazna</h3>
            <a className="btn btn-blue" href="/">Pronađi dijelove</a>
          </div>
        ) : !ready ? (
          <div className="loading"><span className="spinner" /> Učitavam…</div>
        ) : (
          // a new form when the login changes, so the saved details are filled in
          <CheckoutForm key={user?.id || 'gost'} user={user} items={items} onDone={setDone} />
        )}
      </div>
    </>
  );
}

function CheckoutForm({ user, items, onDone }) {
  const [f, setF] = useState({
    name: user?.name || '', phone: user?.phone || '', email: user?.email || '',
    address: user?.address || '', city: user?.city || '', note: '',
  });
  const [remember, setRemember] = useState(Boolean(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { checking, removed } = useFreshPrices(items);
  const total = cartTotal(items);
  const field = (k, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} {...props} />
    </label>
  );

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const order = await placeOrder({ items: items.map(({ kind, id, qty }) => ({ kind, id, qty })), total, customer: f });
      if (user && remember) {
        saveProfile({ name: f.name, phone: f.phone, address: f.address, city: f.city }).then(setUser).catch(() => {});
      }
      cart.clear();
      onDone(order);
      window.scrollTo({ top: 0 });
    } catch (err) {
      if (err.status === 409 && err.data?.lines) cart.refresh(err.data.lines); // show the new prices
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="cart-layout" onSubmit={submit}>
      <div className="checkout-form">
        {!user && (
          <p className="notice">
            Imate račun? <a href={href('racun', { nazad: 'narudzba' })}>Prijavite se</a> da se podaci popune sami i da vidite svoje narudžbe.
            Možete naručiti i bez računa.
          </p>
        )}
        <h3>Podaci za dostavu</h3>
        <div className="form-grid">
          {field('name', 'Ime i prezime *', { required: true, maxLength: 80, autoComplete: 'name' })}
          {field('phone', 'Telefon *', { required: true, maxLength: 30, type: 'tel', autoComplete: 'tel', placeholder: '061 123 456' })}
          {field('address', 'Adresa *', { required: true, maxLength: 120, autoComplete: 'street-address' })}
          {field('city', 'Grad i poštanski broj *', { required: true, maxLength: 60, placeholder: '71000 Sarajevo' })}
          {field('email', 'Email (nije obavezno)', { type: 'email', maxLength: 120, autoComplete: 'email' })}
        </div>
        <label className="field">
          <span>Napomena (npr. broj šasije, vrijeme dostave)</span>
          <textarea rows={3} maxLength={500} value={f.note} onChange={e => setF({ ...f, note: e.target.value })} />
        </label>
        {user && (
          <label className="check">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Zapamti ove podatke u mom računu
          </label>
        )}

        <h3>Plaćanje</h3>
        <label className="pay-option on">
          <input type="radio" name="pay" defaultChecked /> <Icon name="cash" /> <b>Pouzećem</b>
          <span className="muted small">plaćate kuriru pri preuzimanju</span>
        </label>
        <label className="pay-option off">
          <input type="radio" name="pay" disabled /> <Icon name="cash" /> <b>Kartica</b>
          <span className="muted small">uskoro</span>
        </label>
      </div>

      <aside className="cart-summary">
        <h3>Vaša narudžba</h3>
        {items.map(i => (
          <div key={i.kind + i.id} className="sum-row small">
            <span>{i.qty} × {i.name}</span>
            <b>{(i.price * i.qty).toFixed(2)}</b>
          </div>
        ))}
        <div className="sum-row muted small"><span>Dostava</span><span>javljamo pri potvrdi</span></div>
        <div className="sum-row big"><span>Ukupno</span><b>{total.toFixed(2)} KM</b></div>
        {removed > 0 && <p className="error small">Neki artikli više nisu u ponudi i uklonjeni su.</p>}
        {error && <p className="error small">{error}</p>}
        <button className="btn btn-yellow" disabled={busy || checking}>
          {busy ? 'Šaljem…' : 'Potvrdi narudžbu'}
        </button>
        <a className="link small" href={href('korpa')}>← Nazad na korpu</a>
      </aside>
    </form>
  );
}
