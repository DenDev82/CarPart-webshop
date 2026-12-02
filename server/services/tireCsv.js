// Reading tire rows from a supplier's price list (CSV). Kept separate so it can be tested.

// "205/55 R16 91V", "205/55R16", "205 55 16", "205/55 ZR17 94W XL" -> { width, profile, rim, load, speed }
export function parseSize(text) {
  const m = String(text ?? '')
    .toUpperCase()
    .match(/(\d{3})\s*[/ ]\s*(\d{2})\s*(?:Z?R|-|\s)\s*(\d{2}(?:[.,]5)?)(?:\s*(\d{2,3}(?:\/\d{2,3})?)\s*([A-Z]))?/);
  if (!m) return null;
  return {
    width: Number(m[1]),
    profile: Number(m[2]),
    rim: Number(m[3].replace(',', '.')),
    load: m[4] || '',
    speed: m[5] || '',
  };
}

// "Zimska", "winter", "M+S", "Z" -> "zimske"; "all season", "4S", "cjelogodišnja" -> "cjelogodisnje"
export function parseSeason(text) {
  const s = String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
  if (/cjelogod|celogod|all ?season|4 ?s|all ?weather|^c$|^a$/.test(s)) return 'cjelogodisnje';
  if (/zim|winter|snow|3pmsf|^z$|^w$/.test(s)) return 'zimske';
  return 'ljetne';
}

const yes = v => /^(da|yes|y|1|true|x)$/i.test(String(v ?? '').trim());
const money = v => Number(String(v ?? '').replace(/\s/g, '').replace(',', '.')) || 0;

// one CSV row -> tire fields (or null when the row has no code or no readable size)
export function rowToTire(r) {
  const code = String(r.code || r.sifra || r.ean || '').trim();
  const sizeText = r.size || r.dimenzija || '';
  const size = sizeText
    ? parseSize(sizeText)
    : parseSize(`${r.width}/${r.profile} R${r.rim} ${r.load || ''}${r.speed || ''}`);
  if (!code || !size) return null;
  const text = `${sizeText} ${r.model || ''}`;
  return {
    code,
    brand: String(r.brand || r.proizvodjac || '').trim(),
    model: String(r.model || '').trim(),
    ...size,
    load: String(r.load || size.load || '').trim(),
    speed: String(r.speed || size.speed || '').trim().toUpperCase(),
    season: parseSeason(r.season || r.sezona),
    xl: yes(r.xl) || /\bXL\b/i.test(text),
    runflat: yes(r.runflat) || /run ?flat|\bRFT\b|\bROF\b|\bZP\b/i.test(text),
    fuel: String(r.fuel || '').trim().toUpperCase().slice(0, 1),
    wet: String(r.wet || '').trim().toUpperCase().slice(0, 1),
    noise: Number(r.noise) || undefined,
    price: money(r.price || r.cijena),
    stock: Number(r.stock || r.stanje) || 0,
    img: String(r.img || r.slika || '').trim(),
  };
}
