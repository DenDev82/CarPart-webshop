// Checks that typical part names land in the right main category (client/src/data/partGroups.js).
// Add a name here whenever you find one that is sorted wrong, then fix the word lists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupParts } from '../../client/src/data/partGroups.js';

const EXPECT = {
  filteri: ['Filter ulja', 'Filter vazduha', 'Filter goriva', 'Filter kabine', 'Oil Filter', 'Air Filter'],
  kvacilo: ['Set kvačila', 'Zamajac', 'Disk kvačila', 'Poluosovina', 'Clutch Kit', 'Drive Shaft'],
  kocnice: ['Kočioni diskovi', 'Kočione pločice', 'Kočione čeljusti', 'Kočiono crijevo', 'Brake Disc', 'Brake Pad Set', 'Sajla ručne kočnice'],
  remenje: ['Pumpa za vodu + set zupčastog kaiša', 'Set za zupčenje – remen', 'Pumpa za vodu', 'Zupčasti remen', 'Klinasti rebrasti remen', 'Timing Belt Kit', 'Water Pump', 'Zatezač remena'],
  paljenje: ['Svjećica', 'Grijač', 'Bobina', 'Spark Plug', 'Glow Plug', 'Ignition Coil'],
  ispuh: ['Lambda sonda', 'Katalizator', 'DPF filter čestica', 'Exhaust Pipe'],
  ovjes: ['Oscilujuće rame', 'Spona stabilizatora', 'Nosač ramena', 'Amortizer', 'Opruga', 'Ležaj točka', 'Shock Absorber', 'Control Arm', 'Wheel Bearing Kit'],
  upravljanje: ['Krajnik spone', 'Letva volana', 'Servo pumpa', 'Tie Rod End'],
  klima: ['Kompresor klime', 'Kondenzator klime', 'Air Conditioning Compressor'],
  hladjenje: ['Hladnjak motora', 'Termostat', 'Ventilator hladnjaka', 'Radiator', 'Thermostat'],
  gorivo: ['Pumpa goriva', 'Brizgaljka', 'Fuel Pump', 'Injector'],
  elektrika: ['Alternator', 'Starter', 'Akumulator', 'ABS senzor', 'Senzor temperature motora', 'Battery'],
  rasvjeta: ['Far', 'Zadnja svjetla', 'Žmigavac', 'Sijalica', 'Headlight'],
  brisaci: ['Metlica brisača', 'Motor brisača', 'Wiper Blade'],
  karoserija: ['Blatobran', 'Retrovizor', 'Branik', 'Amortizer haube', 'Bumper', 'Door Mirror'],
  motor: ['EGR ventil', 'Nosač motora', 'Brtva glave', 'Turbopunjač', 'Pumpa ulja', 'Klip', 'Gasket, cylinder head', 'Engine Mount'],
  ulja: ['Motorno ulje', 'Ulje za mjenjače', 'Antifriz', 'Kočiono ulje', 'Engine Oil'],
};

test('every typical part name lands in the right category', () => {
  const input = Object.entries(EXPECT).map(([k, names], i) => ({
    id: i, name: 'Kategorija', products: names.map((n, j) => ({ id: i * 100 + j, name: n })),
  }));
  for (const g of groupParts(input)) {
    for (const p of g.products) assert.equal(g.key, Object.keys(EXPECT).find(k => EXPECT[k].includes(p.name)), p.name);
  }
});

test('unknown parts go to "Ostali dijelovi", duplicates are shown once', () => {
  const out = groupParts([{ id: 1, name: 'Razno', products: [{ id: 1, name: 'Komplet prve pomoći' }, { id: 2, name: 'Filter ulja' }, { id: 3, name: 'FILTER ULJA' }] }]);
  assert.equal(out.find(g => g.key === 'ostalo').products.length, 1);
  assert.equal(out.find(g => g.key === 'filteri').products.length, 1);
});
