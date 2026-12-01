const get = async url => {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Request failed: ' + r.status);
  return r.json();
};

const qs = obj =>
  new URLSearchParams(Object.fromEntries(Object.entries(obj).filter(([, v]) => v))).toString();

export const getMakes = () => get('/api/filters/makes');
export const getModels = make => get('/api/filters/models?' + qs({ make }));
export const getEngines = (make, model) => get('/api/filters/engines?' + qs({ make, model }));
export const getParts = params => get('/api/parts?' + qs(params));