import Icon from './Icon.jsx';
import Placeholder from './Placeholder.jsx';
import { CATEGORIES } from '../data/categories.js';
import { waLink } from '../data/shop.js';
import AddToCart from './AddToCart.jsx';

export default function PartCard({ part }) {
  const oem = part.oem || [];
  const cross = part.cross || [];
  const fits = part.fits || [];
  const inStock = part.stock > 0;
  const hasPrice = part.price > 0;
  const cat = CATEGORIES.find(c => c.key === part.category);
  const msg = `Pozdrav, zanima me: ${part.name} ${part.brand || ''} (${part.partNo}${oem[0] ? ', OEM ' + oem[0] : ''})`;

  return (
    <article className="card">
      <div className="card-media">
        <Placeholder img={part.img} icon={cat?.icon} label={part.name} />
        <span className={'stock ' + (inStock ? 'in' : 'out')}>
          {inStock ? 'Na stanju' : 'Na upit'}
        </span>
      </div>

      <div className="card-body">
        <span className="card-brand">{part.brand}</span>
        <h3>{part.name}</h3>
        <p className="card-no">Br. dijela: <b>{part.partNo}</b></p>

        {oem.length > 0 && (
          <div className="codes">
            {oem.slice(0, 4).map(c => <span className="plate" key={c}>OEM {c}</span>)}
          </div>
        )}

        {cross.length > 0 && <p className="muted small">Zamjena: {cross.join(', ')}</p>}

        {fits.length > 0 && (
          <p className="muted small">
            <Icon name="car" size={14} /> {fits.slice(0, 2).map(f => `${f.make} ${f.model} ${f.engine}`).join('; ')}
            {fits.length > 2 ? ` i još ${fits.length - 2}` : ''}
          </p>
        )}
      </div>

      <div className="card-foot">
        <div className="price">
          {hasPrice ? (
            <>{part.price.toFixed(2)} <small>KM</small></>
          ) : (
            <span className="price-ask">Upit za cijenu</span>
          )}
        </div>
        {hasPrice ? (
          <AddToCart kind="part" thing={part} />
        ) : (
          <a className="btn btn-blue btn-sm" href={waLink(msg)}>
            <Icon name="chat" size={18} /> Pošalji upit
          </a>
        )}
      </div>
    </article>
  );
}
