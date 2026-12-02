const get = async url => {
  const r = await fetch(url);
  if (!r.ok) {
    let msg = 'Greška ' + r.status;
    try { msg = (await r.json()).error || msg; } catch { /* answer was not JSON */ }
    throw new Error(msg);
  }
  return r.json();
};

const qs = obj =>
  new URLSearchParams(Object.fromEntries(Object.entries(obj).filter(([, v]) => v))).toString();

// your own shop parts (from MongoDB)
export const getParts = params => get('/api/parts?' + qs(params));

// the catalog (from the catalog API via your server): manufacturers, models, engines, products, oem
export const cat = (level, params = {}) => get(`/api/catalog/${level}?` + qs(params));