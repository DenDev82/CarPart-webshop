import Placeholder from './Placeholder.jsx';
import Icon from './Icon.jsx';
import { CATEGORIES } from '../data/categories.js';
import { href } from '../router.js';

export default function CategoryTiles({ limit }) {
  const list = limit ? CATEGORIES.slice(0, limit) : CATEGORIES;
  return (
    <div className="tiles">
      {list.map(c => (
        <a key={c.key} className="tile" href={c.page ? href(c.page) : href('dijelovi', { kat: c.key })}>
          <Placeholder img={c.img} icon={c.icon} label={c.name} className="tile-img" />
          <div className="tile-body">
            <b>{c.name}</b>
            <span>{c.note}</span>
          </div>
          <Icon name="arrow" size={18} className="tile-arrow" />
        </a>
      ))}
    </div>
  );
}
