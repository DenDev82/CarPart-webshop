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

// tires: getTires({ w: 205, p: 55, r: 16 }), and the sizes we have
export const getTires = params => get('/api/tires?' + qs(params));
export const getTireSizes = () => get('/api/tires/sizes');

// which of the shop's own parts match these OEM numbers (for the vehicle page)
export const getPartsByOem = async numbers => {
  const r = await fetch('/api/parts/by-oem', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ numbers }),
  });
  if (!r.ok) throw new Error('Greška ' + r.status);
  return r.json();
};
