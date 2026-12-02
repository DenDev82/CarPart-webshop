import { useEffect, useState } from 'react';
import { cat } from './api.js';

// Loads one catalog level, e.g. useCatalog('models', { manufacturerId }, Boolean(manufacturerId)).
// Returns { data, loading, error }. Nothing is loaded while `enabled` is false.
export function useCatalog(level, params, enabled = true) {
  const key = enabled ? level + '?' + new URLSearchParams(params).toString() : null;
  // the answer remembers which request it belongs to; while it doesn't match, we're loading
  const [res, setRes] = useState({ key: null, data: [], error: '' });

  useEffect(() => {
    if (!key) return;
    let current = true; // ignore answers that arrive after the selection changed
    const [lvl, query] = key.split('?');
    cat(lvl, Object.fromEntries(new URLSearchParams(query)))
      .then(data => current && setRes({ key, data, error: '' }))
      .catch(e => current && setRes({ key, data: [], error: e.message }));
    return () => { current = false; };
  }, [key]);

  const ready = res.key === key;
  return {
    data: key && ready ? res.data : [],
    loading: Boolean(key) && !ready,
    error: key && ready ? res.error : '',
  };
}
