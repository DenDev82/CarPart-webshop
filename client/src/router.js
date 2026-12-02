// Tiny page switcher using normal addresses:
//   /dijelovi?q=filter  ->  { page: 'dijelovi', params: { q: 'filter' } }
// Clicks on our own links change the page without reloading.
// Hosting must send index.html for every address (the Express server in server/app.js does this).
import { useEffect, useState } from 'react';

const parse = () => ({
  page: window.location.pathname.replace(/^\/+|\/+$/g, ''),
  params: Object.fromEntries(new URLSearchParams(window.location.search)),
});

// old links like /#/kontakt (from before) still work
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', window.location.hash.slice(1));
}

const NAV_EVENT = 'app:navigate';

export const href = (page, params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return '/' + page + (q ? '?' + q : '');
};

// keepScroll: stay where you are on the page (e.g. when changing a filter)
export const navigate = (url, { keepScroll = false } = {}) => {
  if (url === window.location.pathname + window.location.search) return;
  window.history.pushState(null, '', url);
  window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: { keepScroll } }));
};

export const go = (page, params, opts) => navigate(href(page, params), opts);

export function useRoute() {
  const [route, setRoute] = useState(parse);

  useEffect(() => {
    const onChange = e => {
      setRoute(parse());
      if (!e.detail?.keepScroll) window.scrollTo({ top: 0 });
    };
    // a click on one of our own links: switch page without reloading
    const onClick = e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a');
      if (!a || a.target || a.hasAttribute('download') || a.origin !== window.location.origin) return;
      if (a.pathname.startsWith('/api')) return;
      e.preventDefault();
      navigate(a.pathname + a.search);
    };
    window.addEventListener('popstate', onChange);
    window.addEventListener(NAV_EVENT, onChange);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onChange);
      window.removeEventListener(NAV_EVENT, onChange);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return route;
}
