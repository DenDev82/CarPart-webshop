// Who is logged in. Asked from the server once when the site opens.
import { useSyncExternalStore } from 'react';
import { getMe } from './api.js';

let state = { user: null, ready: false };
const listeners = new Set();
export const setUser = user => {
  state = { user, ready: true };
  listeners.forEach(fn => fn());
};

getMe()
  .then(setUser)
  .catch(() => setUser(null));

const subscribe = fn => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
// { user, ready }  (user is null when nobody is logged in; ready is false until the server answered)
export const useSession = () => useSyncExternalStore(subscribe, () => state);
