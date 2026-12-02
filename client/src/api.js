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

// ---------- sending data (logins, cart, orders, admin) ----------
// errors carry .status and the server's answer in .data
export async function send(method, url, body) {
  const r = await fetch(url, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try {
    data = await r.json();
  } catch {
    /* empty answer */
  }
  if (!r.ok) throw Object.assign(new Error(data?.error || 'Greška ' + r.status), { status: r.status, data });
  return data;
}

// accounts
export const getMe = () => send('GET', '/api/auth/me');
export const login = (email, password) => send('POST', '/api/auth/login', { email, password });
export const register = data => send('POST', '/api/auth/register', data);
export const logout = () => send('POST', '/api/auth/logout');
export const saveProfile = data => send('PUT', '/api/auth/me', data);
export const getMyOrders = () => send('GET', '/api/auth/orders');

// cart and orders
export const quoteCart = items => send('POST', '/api/cart/quote', { items });
export const placeOrder = data => send('POST', '/api/orders', data);

// parts the admin added for a car
export const getPartsByVehicle = vehicleId => get('/api/parts/by-vehicle?' + qs({ vehicleId }));

// admin panel
export const admin = {
  parts: q => send('GET', '/api/admin/parts?' + qs({ q })),
  addPart: data => send('POST', '/api/admin/parts', data),
  savePart: (id, data) => send('PUT', '/api/admin/parts/' + id, data),
  deletePart: id => send('DELETE', '/api/admin/parts/' + id),
  tires: q => send('GET', '/api/admin/tires?' + qs({ q })),
  addTire: data => send('POST', '/api/admin/tires', data),
  saveTire: (id, data) => send('PUT', '/api/admin/tires/' + id, data),
  deleteTire: id => send('DELETE', '/api/admin/tires/' + id),
  orders: status => send('GET', '/api/admin/orders?' + qs({ status })),
  setOrderStatus: (id, status) => send('PATCH', '/api/admin/orders/' + id, { status }),
};
