// Tiny page switcher using the part of the address after "#".
//   #/dijelovi?q=filter  ->  { page: 'dijelovi', params: { q: 'filter' } }
// Works on any hosting without server settings.
import { useEffect, useState } from 'react';

const parse = () => {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [page, query = ''] = h.split('?');
  return { page: page || '', params: Object.fromEntries(new URLSearchParams(query)) };
};

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => {
      setRoute(parse());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const href = (page, params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return '#/' + page + (q ? '?' + q : '');
};

export const go = (page, params) => {
  window.location.hash = href(page, params).slice(1);
};
