// Main part categories shown as tiles.
//  key:  must match the "category" column in data/roster.csv (used for filtering)
//  page: opens its own page instead of the parts list (tires)
//  img:  path to a real photo later (put files in client/public/img/), null = placeholder
export const CATEGORIES = [
  { key: 'Filteri', name: 'Filteri', icon: 'filter', img: null, note: 'Ulja, zraka, goriva, kabine' },
  { key: 'gume', page: 'gume', name: 'Gume', icon: 'tire', img: null, note: 'Ljetne, zimske, cjelogodišnje' },
  { key: 'Kočnice', name: 'Kočnice', icon: 'brake', img: null, note: 'Diskovi, pločice, čeljusti' },
  { key: 'Motor', name: 'Motor', icon: 'engine', img: null, note: 'Zupčasti remen, pumpe, brtve' },
  { key: 'Ovjes', name: 'Ovjes i upravljanje', icon: 'spring', img: null, note: 'Amortizeri, opruge, spone' },
  { key: 'Elektrika', name: 'Elektrika', icon: 'bolt', img: null, note: 'Akumulatori, alternatori, senzori' },
  { key: 'Hlađenje', name: 'Hlađenje', icon: 'thermo', img: null, note: 'Hladnjaci, termostati, pumpe' },
  { key: 'Ispuh', name: 'Ispušni sistem', icon: 'exhaust', img: null, note: 'Lonci, DPF, lambda sonde' },
  { key: 'Kvačilo', name: 'Kvačilo i mjenjač', icon: 'gear', img: null, note: 'Setovi kvačila, zamajci' },
  { key: 'Ulja', name: 'Ulja i tečnosti', icon: 'drop', img: null, note: 'Motorna ulja, antifriz' },
  { key: 'Rasvjeta', name: 'Rasvjeta', icon: 'bulb', img: null, note: 'Sijalice, farovi, štopovi' },
  { key: 'Brisači', name: 'Brisači', icon: 'wiper', img: null, note: 'Metlice i motori brisača' },
  { key: 'Karoserija', name: 'Karoserija', icon: 'door', img: null, note: 'Retrovizori, branici, maske' },
];

// makes shown on the home page (text only; no logos)
export const BRANDS = [
  'Volkswagen', 'Audi', 'Škoda', 'Seat', 'Opel', 'Mercedes-Benz', 'BMW', 'Renault',
  'Peugeot', 'Citroën', 'Fiat', 'Ford', 'Dacia', 'Toyota', 'Hyundai', 'Kia',
];
