// Pure helper functions for the preload script (no database, no API), easy to test.

// "Škoda", "CITROËN", "Cee'd" -> "SKODA", "CITROEN", "CEE D"
export const normName = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim();

export const yearOf = d => Number(String(d ?? '').match(/\d{4}/)?.[0]) || null;

// the catalog manufacturer that matches one PRELOAD entry, or undefined
export const findMake = (manufacturers, entry) => {
  const wanted = entry.make.map(normName);
  for (const w of wanted) {
    const m = manufacturers.find(x => normName(x.name) === w);
    if (m) return m;
  }
};

// does a catalog model name belong to a keyword like "GOLF" or "RAV 4|RAV4"?
// "GOLF IV (1J1)" matches "GOLF"; "323" does NOT match "3".
export const modelMatches = (modelName, keyword) => {
  const n = normName(modelName);
  return keyword.split('|').map(normName).some(k => n === k || n.startsWith(k + ' '));
};

// Picks the models to preload for one make, ordered: keyword priority first,
// then cars closest to 2006 (the most common age on Bosnian roads).
export const pickModels = (models, keywords, minYear) => {
  const seen = new Set();
  const out = [];
  keywords.forEach(kw => {
    const hits = models
      .filter(m => !seen.has(m.id) && modelMatches(m.name, kw))
      .filter(m => !yearOf(m.to) || yearOf(m.to) >= minYear)
      .sort((a, b) => Math.abs((yearOf(a.from) || 2006) - 2006) - Math.abs((yearOf(b.from) || 2006) - 2006));
    hits.forEach(m => { seen.add(m.id); out.push(m); });
  });
  return out;
};

// Mixes the makes' lists so the 1st model of every make comes first, then every 2nd, ...
export const roundRobin = lists => {
  const out = [];
  const longest = Math.max(0, ...lists.map(l => l.length));
  for (let i = 0; i < longest; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
};
