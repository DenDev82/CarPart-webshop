import { cart, useCart, cartTotal } from '../cart.js';
import Icon from '../components/Icon.jsx';
import Placeholder from '../components/Placeholder.jsx';
import { PageHead } from './InfoPages.jsx';
import { href } from '../router.js';
import { useFreshPrices } from '../useFreshPrices.js';

export default function Cart() {
  const items = useCart();
  const { removed } = useFreshPrices(items);
  const total = cartTotal(items);

  return (
    <>
      <PageHead title="Korpa" />
      <div className="wrap page">
        {removed > 0 && <p className="notice">Neki artikli više nisu u ponudi ili nemaju cijenu, pa su uklonjeni iz korpe.</p>}
        {items.length === 0 ? (
          <div className="empty">
            <Icon name="cart" size={34} />
            <h3>Korpa je prazna</h3>
            <p>Odaberite vozilo na početnoj stranici ili pretražite dijelove.</p>
            <a className="btn btn-blue" href="/">Pronađi dijelove</a>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-lines">
              {items.map(i => (
                <article key={i.kind + i.id} className="cart-line">
                  <Placeholder img={i.img} icon={i.kind === 'tire' ? 'tire' : 'wrench'} label={i.name} className="cart-img" />
                  <div className="cart-info">
                    <h3>{i.name}</h3>
                    <p className="muted small">{[i.brand, i.partNo && `Br. ${i.partNo}`].filter(Boolean).join(' · ')}</p>
                    <p className="small">{i.price.toFixed(2)} KM / kom</p>
                  </div>
                  <div className="qty">
                    <button onClick={() => cart.setQty(i.id, i.qty - 1)} disabled={i.qty <= 1} aria-label="Manje"><Icon name="minus" size={16} /></button>
                    <span>{i.qty}</span>
                    <button onClick={() => cart.setQty(i.id, i.qty + 1)} aria-label="Više"><Icon name="plus" size={16} /></button>
                  </div>
                  <b className="cart-sum">{(i.price * i.qty).toFixed(2)} KM</b>
                  <button className="icon-btn" onClick={() => cart.remove(i.id)} aria-label={'Ukloni ' + i.name}>
                    <Icon name="trash" size={18} />
                  </button>
                </article>
              ))}
            </div>
            <aside className="cart-summary">
              <h3>Ukupno</h3>
              <div className="sum-row"><span>Artikli</span><b>{total.toFixed(2)} KM</b></div>
              <div className="sum-row muted small"><span>Dostava</span><span>javljamo pri potvrdi</span></div>
              <div className="sum-row big"><span>Za platiti</span><b>{total.toFixed(2)} KM</b></div>
              <a className="btn btn-yellow" href={href('narudzba')}>Nastavi na narudžbu <Icon name="arrow" size={18} /></a>
              <p className="muted small"><Icon name="cash" size={16} /> Plaćanje pouzećem, pri preuzimanju.</p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
