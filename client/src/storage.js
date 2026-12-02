// Remembers small things in this browser (the chosen car, the last tire size), so they
// are still there after a page reload. Fails quietly when the browser blocks storage.
export function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem('ams:' + key));
    return v && typeof v === 'object' ? v : fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    if (value == null) localStorage.removeItem('ams:' + key);
    else localStorage.setItem('ams:' + key, JSON.stringify(value));
  } catch {
    /* private window or storage turned off: nothing is remembered, the site still works */
  }
}
