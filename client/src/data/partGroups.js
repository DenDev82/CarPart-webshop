// Main categories for a chosen vehicle. The catalog has hundreds of small categories;
// every part is put into ONE of these groups by matching words in its name.
//
//  words: word starts to look for, MOST POPULAR FIRST (the first 4 matches are shown on the card).
//         Written without č/ć/š/ž/đ (they are removed before matching). Bosnian + English,
//         because the catalog language may be either.
//  not:   words that exclude a part from this group (e.g. "Amortizer haube" is not suspension)
//  The ORDER of groups matters: the first group whose word matches wins.
//  e.g. "Filter ulja" must land in Filteri, so Filteri comes before Ulja.
//  img: a photo later (put it in client/public/img/), null = placeholder icon.
export const PART_GROUPS = [
  // oils first, so "Motorno ulje" / "Kočiono ulje" don't land in Motor / Kočnice;
  // but oil FILTERS, PUMPS, coolers... stay in their own groups
  { key: 'ulja', name: 'Ulja i tečnosti', icon: 'drop', img: null,
    not: ['filter', 'pump', 'hladnjak', 'cooler', 'senzor', 'sensor', 'davac', 'karter', 'sump', 'brtv', 'seal', 'cep', 'plug', 'posuda', 'reservoir'],
    words: ['motorno ulje', 'ulje za mjenjac', 'ulje', 'antifriz', 'rashladna tecnost', 'tecnost', 'kociono ulje', 'mast', 'aditiv',
      'engine oil', 'motor oil', 'gear oil', 'transmission oil', 'antifreeze', 'brake fluid', 'coolant fluid', 'grease'] },

  { key: 'filteri', name: 'Filteri', icon: 'filter', img: null,
    not: ['cestic', 'dpf', 'particulate'],
    words: ['filter ulja', 'filter vazduha', 'filter zraka', 'filter goriva', 'filter kabine', 'filter', 'filtar',
      'oil filter', 'air filter', 'fuel filter', 'cabin filter', 'pollen filter'] },

  { key: 'kvacilo', name: 'Kvačilo i mjenjač', icon: 'gear', img: null,
    words: ['set kvacila', 'kvacil', 'zamajac', 'potisni lezaj', 'mjenjac', 'menjac', 'poluosovin', 'homokinet', 'kardan',
      'clutch', 'flywheel', 'release bearing', 'gearbox', 'transmission', 'drive shaft', 'cv joint', 'propshaft'] },

  { key: 'kocnice', name: 'Kočioni sistem', icon: 'brake', img: null,
    words: ['kocioni disk', 'kocione plocice', 'plocic', 'kocion cel', 'celjust', 'kocion', 'kocni', 'bubanj', 'papuc',
      'brake disc', 'brake pad', 'brake caliper', 'brake', 'drum'] },

  { key: 'remenje', name: 'Remenje i pumpa vode', icon: 'wrench', img: null,
    words: ['set zupcast', 'zupcast', 'set za zupcenje', 'pumpa za vodu', 'vodena pumpa', 'klinasti remen', 'remen', 'kais', 'lanac razvod', 'zatezac', 'roler',
      'timing belt', 'timing chain', 'water pump', 'v-ribbed belt', 'belt', 'tensioner', 'idler'] },

  { key: 'paljenje', name: 'Paljenje i grijači', icon: 'bolt', img: null,
    words: ['svjecic', 'svecic', 'grijac', 'bobina', 'indukcion', 'kabl za paljenje',
      'spark plug', 'glow plug', 'ignition coil', 'ignition'] },

  { key: 'ispuh', name: 'Ispušni sistem', icon: 'exhaust', img: null,
    words: ['lambda', 'katalizator', 'dpf', 'filter cestica', 'lonac', 'auspuh', 'ispus', 'ispuh',
      'lambda sensor', 'catalytic', 'particulate', 'silencer', 'muffler', 'exhaust'] },

  { key: 'ovjes', name: 'Sistem oslanjanja', icon: 'spring', img: null,
    not: ['haub', 'prtljaz', 'gepek', 'bonnet', 'tailgate', 'boot'],
    words: ['amortizer', 'opruga', 'oscilujuc', 'rame', 'vilica', 'spona stabilizatora', 'stabilizator', 'lezaj tocka', 'glavcin', 'kugl', 'silent', 'selen', 'nosac amortizera',
      'shock absorber', 'coil spring', 'control arm', 'track control', 'stabiliser', 'stabilizer', 'wheel bearing', 'wheel hub', 'ball joint', 'bush', 'strut'] },

  { key: 'upravljanje', name: 'Upravljanje', icon: 'car', img: null,
    words: ['krajnik', 'spona', 'letva volana', 'letva', 'servo pumpa', 'servo', 'upravlja', 'volan',
      'tie rod', 'steering', 'power steering'] },

  { key: 'klima', name: 'Klima uređaj', icon: 'thermo', img: null,
    words: ['kompresor klim', 'klima', 'kondenzator', 'isparivac', 'susac',
      'air conditioning', 'compressor', 'condenser', 'evaporator', 'dryer'] },

  { key: 'hladjenje', name: 'Hlađenje motora', icon: 'thermo', img: null,
    words: ['hladnjak', 'radijator', 'termostat', 'ventilator', 'posuda rashladne', 'crijevo hladnjaka',
      'radiator', 'thermostat', 'cooling', 'fan', 'coolant'] },

  { key: 'gorivo', name: 'Sistem goriva', icon: 'drop', img: null,
    words: ['pumpa goriva', 'brizgaljk', 'injektor', 'dizn', 'gorivo', 'goriva',
      'fuel pump', 'injector', 'injection', 'fuel'] },

  { key: 'elektrika', name: 'Elektrika', icon: 'bolt', img: null,
    words: ['alternator', 'alnaser', 'alanaser', 'starter', 'anlaser', 'elektropokretac', 'akumulator', 'senzor', 'davac', 'relej', 'osigurac', 'prekidac', 'sklopka', 'kabl',
      'battery', 'sensor', 'switch', 'relay', 'fuse', 'control unit', 'cable', 'wiring'] },

  { key: 'rasvjeta', name: 'Rasvjeta', icon: 'bulb', img: null,
    words: ['far', 'zadnja svjetl', 'svjetl', 'stop svjetl', 'stop', 'migavac', 'zmigavac', 'sijalic', 'zarulj', 'magl',
      'headlight', 'tail light', 'rear light', 'indicator', 'bulb', 'fog', 'lamp', 'light'] },

  { key: 'brisaci', name: 'Brisači i stakla', icon: 'wiper', img: null,
    words: ['metlica', 'brisac', 'motor brisaca', 'pumpa za pranje', 'staklo',
      'wiper blade', 'wiper', 'washer', 'window', 'glass'] },

  { key: 'karoserija', name: 'Karoserija', icon: 'door', img: null,
    words: ['blatobran', 'branik', 'retrovizor', 'ogledal', 'hauba', 'haube', 'vrata', 'maska', 'brava', 'kuka', 'amortizer haube', 'amortizer prtljaznika',
      'wing', 'fender', 'bumper', 'mirror', 'bonnet', 'hood', 'door', 'grille', 'lock', 'tow', 'tailgate'] },

  { key: 'motor', name: 'Dijelovi motora', icon: 'engine', img: null,
    words: ['turbo', 'egr', 'nosac motora', 'brtva glave', 'brtv', 'dihtung', 'zaptiv', 'klip', 'ventil', 'bregast', 'radilic', 'pumpa ulja', 'hladnjak ulja', 'karter', 'glava', 'usis', 'motor',
      'turbocharger', 'egr valve', 'engine mount', 'gasket', 'seal', 'piston', 'valve', 'camshaft', 'crankshaft', 'oil pump', 'oil cooler', 'oil sump', 'intake', 'engine'] },

];

// the order the cards are SHOWN in (most bought first); separate from the matching order above
export const DISPLAY_ORDER = [
  'filteri', 'kocnice', 'remenje', 'ovjes', 'motor', 'ulja', 'kvacilo', 'elektrika', 'hladjenje',
  'paljenje', 'ispuh', 'upravljanje', 'gorivo', 'klima', 'rasvjeta', 'brisaci', 'karoserija', 'ostalo',
];

// which shop category tile (data/categories.js) each group belongs to, for parts the admin adds
export const GROUP_TILE = {
  ulja: 'Ulja', filteri: 'Filteri', kvacilo: 'Kvačilo', kocnice: 'Kočnice', remenje: 'Motor', paljenje: 'Elektrika',
  ispuh: 'Ispuh', ovjes: 'Ovjes', upravljanje: 'Ovjes', klima: 'Hlađenje', hladjenje: 'Hlađenje', gorivo: 'Motor',
  elektrika: 'Elektrika', rasvjeta: 'Rasvjeta', brisaci: 'Brisači', karoserija: 'Karoserija', motor: 'Motor',
};

// everything that matched no group
export const OTHER_GROUP = { key: 'ostalo', name: 'Ostali dijelovi', icon: 'wrench', img: null, words: [] };

// "Kočione pločice" -> "kocione plocice"
export const normText = s =>
  String(s ?? '')
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// part/OEM numbers compared without spaces, dashes, dots: "1K0 698-151" -> "1k0698151"
export const normNo = s => String(s ?? '').toLowerCase().replace(/[\s\-_./]/g, '');

// does the text contain a word that STARTS with `w`? ("kocione plocice" contains "plocic")
const has = (text, w) => (' ' + text).includes(' ' + w);

// index of the first (most popular) word that matches, or -1
const rankIn = (group, text) =>
  group.not?.some(w => has(text, w)) ? -1 : group.words.findIndex(w => has(text, w));

// Puts the vehicle's parts into the main groups.
// input: [{ id, name: 'catalog category', products: [{ id, name }] }]
// output: [{ ...group, products: [{ id, name, sub, rank }] }]  (only groups that have parts)
export function groupParts(catalogGroups) {
  const out = new Map([...PART_GROUPS, OTHER_GROUP].map(g => [g.key, { ...g, products: [] }]));
  const seen = new Set(); // the catalog lists some parts in several categories: show each once

  for (const cg of catalogGroups || []) {
    for (const p of cg.products || []) {
      const name = normText(p.name);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      // the part's own name decides first; the catalog category only if the name says nothing
      let group = PART_GROUPS.find(g => rankIn(g, name) >= 0);
      let rank = group ? rankIn(group, name) : -1;
      if (!group) {
        const sub = normText(cg.name);
        group = PART_GROUPS.find(g => rankIn(g, sub) >= 0);
        rank = 999; // matched only by its category: show after the well-known parts
      }
      out.get(group?.key || OTHER_GROUP.key).products.push({ ...p, sub: cg.name, rank: group ? rank : 999 });
    }
  }

  const place = k => (DISPLAY_ORDER.indexOf(k) + 1 || 99);
  return [...out.values()]
    .filter(g => g.products.length)
    .sort((a, b) => place(a.key) - place(b.key))
    .map(g => ({
      ...g,
      products: g.products.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)),
    }));
}
