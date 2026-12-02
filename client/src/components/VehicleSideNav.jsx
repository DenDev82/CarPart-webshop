import { useState } from 'react';
import Icon from './Icon.jsx';

// Left menu on the vehicle page: every main category, each opens to show its part types.
//  groups:   from groupParts()
//  openKey:  the selected category; productId: the selected part type (or null = whole category)
export default function VehicleSideNav({ groups, openKey, productId, onSelect }) {
  // which categories are unfolded (the selected one starts unfolded)
  const [expanded, setExpanded] = useState(() => new Set([openKey]));
  const [mobileOpen, setMobileOpen] = useState(false); // on phones the menu is folded by default

  const toggle = key => {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpanded(next);
  };

  const choose = (key, id = null) => {
    // clicking the name of the category you are already in just folds/unfolds it
    if (key === openKey && id === null && productId === null) return toggle(key);
    setExpanded(new Set(expanded).add(key));
    setMobileOpen(false);
    onSelect(key, id);
  };

  const current = groups.find(g => g.key === openKey);

  return (
    <aside className={'vside' + (mobileOpen ? ' open' : '')}>
      <button className="vside-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen}>
        <Icon name="menu" size={20} /> Kategorije: <b>{current?.name}</b>
        <Icon name="arrow" size={16} className={'chev' + (mobileOpen ? ' up' : '')} />
      </button>

      <div className="vside-body">
        <h4>Kategorije</h4>
        {groups.map(g => {
          const isOpen = expanded.has(g.key);
          return (
            <div key={g.key} className={'vgroup' + (g.key === openKey ? ' active' : '')}>
              <div className="vgroup-head">
                <button className="vgroup-name" onClick={() => choose(g.key)}>
                  <Icon name={g.icon} size={18} /> {g.name}
                </button>
                <button
                  className="vgroup-arrow"
                  onClick={() => toggle(g.key)}
                  aria-label={(isOpen ? 'Zatvori ' : 'Otvori ') + g.name}
                  aria-expanded={isOpen}
                >
                  <Icon name="arrow" size={16} className={'chev' + (isOpen ? ' up' : '')} />
                </button>
              </div>
              {isOpen && (
                <ul>
                  {g.products.map(p => (
                    <li key={p.id}>
                      <button
                        className={g.key === openKey && productId === p.id ? 'on' : ''}
                        onClick={() => choose(g.key, p.id)}
                      >
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
