// Change this one number to change the language of the whole catalog.
// 4 = English, 25 = Serbian (check the category names to confirm).
const LANG = 25;

const byName = (a, b) => String(a.name ?? a.text).localeCompare(String(b.name ?? b.text));

// removes duplicate ids (the API sometimes returns the same item twice)
const uniq = list => [...new Map(list.map(x => [x.id, x])).values()];

// category tree: { "100001": { text, children: {...} or [] } }  ->  [{ id, text, children: [...] }]
// where each kind of id comes from
const FROM_MAKES = { param: 'manufacturerId', key: '/manufacturers/list', field: 'manufacturers.manufacturerId' };
const FROM_MODELS = { param: 'modelId', key: '/models/list', field: 'models.modelId' };
const FROM_ENGINES = { param: 'vehicleId', key: '/types/', field: 'modelTypes.vehicleId' };

const tree = obj =>
  Object.entries(Array.isArray(obj) || !obj ? {} : obj)
    .map(([id, n]) => ({ id: Number(id), text: n.text, children: tree(n.children) }))
    .sort(byName);

// {placeholders} in a path are filled from the query string the website sends.
// listKey  = the endpoint is paged; this is the name of the array in the response.
// maxPages = stop after this many pages (saves your API quota).
// parent   = where the id must already be known from (a cached list). Ids nobody has
//            seen in a cached list are refused, so made-up ids never cost an API call.
export const LEVELS = {
  manufacturers: {
    path: '/manufacturers/list/type-id/1',
    transform: d =>
      uniq(d.manufacturers.map(m => ({ id: m.manufacturerId, name: m.manufacturerName }))).sort(byName),
  },

  models: {
    parent: FROM_MAKES,
    path: `/models/list/type-id/1/manufacturer-id/{manufacturerId}/lang-id/${LANG}/country-filter-id/63`,
    listKey: 'models',
    transform: items =>
      uniq(
        items.map(m => ({ id: m.modelId, name: m.modelName, from: m.modelYearFrom, to: m.modelYearTo }))
      ).sort(byName),
  },

  engines: {
    parent: FROM_MODELS,
    path: `/types/type-id/1/list-vehicles-types/{modelId}/lang-id/${LANG}/country-filter-id/63`,
    listKey: 'modelTypes',
    transform: items =>
      uniq(
        items.map(v => ({
          id: v.vehicleId,
          name: v.typeEngineName,
          fuel: v.fuelType,
          kw: Math.round(Number(v.powerKw)) || null,
          ps: Math.round(Number(v.powerPs)) || null,
          cc: Math.round(Number(v.capacityTech)) || null,
          code: v.engineCodes,
          body: v.bodyType,
          from: v.constructionIntervalStart,
          to: v.constructionIntervalEnd,
        }))
      ),
  },

  categories: {
    parent: FROM_ENGINES,
    path: `/category/type-id/1/products-groups-variant-3/{vehicleId}/lang-id/${LANG}`,
    transform: d => tree(d.categories),
  },

  // flat product list for a vehicle, grouped by category
  products: {
    parent: FROM_ENGINES,
    path: `/category/type-id/1/list-products-names-with-category?vehicleId={vehicleId}&langId=${LANG}`,
    listKey: 'products',
    maxPages: 7,
    transform: items => {
      const groups = new Map();
      for (const p of items) {
        const id = p.categoryId ?? 0;
        if (!groups.has(id)) groups.set(id, { id, name: p.categoryName ?? 'Ostalo', products: [] });
        groups.get(id).products.push({ id: p.productId, name: p.productName });
      }
      return [...groups.values()]
        .sort(byName)
        .map(g => ({ ...g, products: uniq(g.products).sort(byName) }));
    },
  },

  // OEM numbers for a vehicle, grouped by product type
  oem: {
    parent: FROM_ENGINES,
    path: `/articles-oem/selecting-oem-parts-vehicle-modification-description-product-group/type-id/1/vehicle-id/{vehicleId}/lang-id/${LANG}/search-param/filter`,
    listKey: 'oemNumbers',
    maxPages: 2, // 200 numbers is enough to start, and saves quota
    transform: items => {
      const groups = new Map();
      for (const o of items) {
        if (!groups.has(o.articleProductName)) groups.set(o.articleProductName, new Set());
        groups.get(o.articleProductName).add(o.articleOemNo);
      }
      return [...groups]
        .map(([product, set]) => ({ product, numbers: [...set].sort() }))
        .sort((a, b) => a.product.localeCompare(b.product));
    },
  },
};