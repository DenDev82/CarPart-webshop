import Icon from './Icon.jsx';
import Placeholder from './Placeholder.jsx';
import { waLink } from '../data/shop.js';

// One row in the vehicle's parts list.
//  part:     one of the shop's own parts (has price, stock, brand)  -> "Kupi"
//  or
//  product:  a part type we don't stock, with its OEM numbers        -> "Pošalji upit"
export default function PartRow({ part, product, numbers = [], icon, vehicle, onPickOem }) {
  const forCar = vehicle ? ` za ${vehicle}` : '';

  if (part) {
    const inStock = part.stock > 0;
    const hasPrice = part.price > 0;
    const shown = numbers.length ? numbers : part.oem || [];
    const msg = hasPrice
      ? `Pozdrav, želim naručiti: ${part.name} ${part.brand || ''} (${part.partNo})${forCar}, cijena ${part.price.toFixed(2)} KM. Plaćanje pouzećem.`
      : `Pozdrav, zanima me cijena: ${part.name} ${part.brand || ''} (${part.partNo})${forCar}.`;
    return (
      <article className="prow">
        <Placeholder img={part.img} icon={icon} label={part.name} className="prow-img" />
        <div className="prow-info">
          <h3>{part.name}</h3>
          <p className="prow-meta">
            <span>Proizvođač: <b>{part.brand || '—'}</b></span>
            <span>Br. dijela: <b className="mono">{part.partNo}</b></span>
          </p>
          <OemPlates numbers={shown} onPickOem={onPickOem} />
        </div>
        <div className="prow-buy">
          <span className={'stock-tag ' + (inStock ? 'in' : 'out')}>{inStock ? 'Na stanju' : 'Na upit'}</span>
          <div className="price">
            {hasPrice ? <>{part.price.toFixed(2)} <small>KM</small></> : <span className="price-ask">Upit za cijenu</span>}
          </div>
          <a className={'btn btn-sm ' + (hasPrice ? 'btn-yellow' : 'btn-blue')} href={waLink(msg)}>
            <Icon name="chat" size={18} /> {hasPrice ? 'Kupi' : 'Pošalji upit'}
          </a>
        </div>
      </article>
    );
  }

  const msg = `Pozdrav, tražim: ${product.name}${forCar}.${numbers.length ? ' OEM: ' + numbers.slice(0, 5).join(', ') : ''}`;
  return (
    <article className="prow prow-ask">
      <Placeholder icon={icon} label={product.name} className="prow-img" />
      <div className="prow-info">
        <h3>{product.name}</h3>
        <p className="prow-meta">
          <span>Proizvođač: <b>original ili zamjenski, po izboru</b></span>
        </p>
        {numbers.length > 0 ? (
          <OemPlates numbers={numbers} onPickOem={onPickOem} />
        ) : (
          <p className="muted small">OEM broj provjeravamo po vašem vozilu.</p>
        )}
      </div>
      <div className="prow-buy">
        <span className="stock-tag out">Po narudžbi</span>
        <div className="price"><span className="price-ask">Upit za cijenu</span></div>
        <a className="btn btn-sm btn-blue" href={waLink(msg)}>
          <Icon name="chat" size={18} /> Pošalji upit
        </a>
      </div>
    </article>
  );
}

function OemPlates({ numbers, onPickOem }) {
  if (!numbers.length) return null;
  const first = numbers.slice(0, 4);
  return (
    <div className="codes">
      {first.map(n => (
        <button key={n} className="plate btn-plate" title="Traži ovaj broj u ponudi" onClick={() => onPickOem?.(n)}>
          OEM {n}
        </button>
      ))}
      {numbers.length > first.length && <span className="muted small">+ još {numbers.length - first.length}</span>}
    </div>
  );
}
