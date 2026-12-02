import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSize, parseSeason, rowToTire } from '../services/tireCsv.js';

test('tire sizes are read in the usual ways of writing them', () => {
  assert.deepEqual(parseSize('205/55 R16 91V'), { width: 205, profile: 55, rim: 16, load: '91', speed: 'V' });
  assert.deepEqual(parseSize('205/55R16'), { width: 205, profile: 55, rim: 16, load: '', speed: '' });
  assert.equal(parseSize('225/45 ZR17 94W XL').rim, 17);
  assert.equal(parseSize('205 55 16').profile, 55);
  assert.equal(parseSize('nema dimenzije'), null);
});

test('seasons in Bosnian and English', () => {
  assert.equal(parseSeason('Zimska'), 'zimske');
  assert.equal(parseSeason('winter'), 'zimske');
  assert.equal(parseSeason('Cjelogodišnja'), 'cjelogodisnje');
  assert.equal(parseSeason('All Season'), 'cjelogodisnje');
  assert.equal(parseSeason('Ljetna'), 'ljetne');
  assert.equal(parseSeason(''), 'ljetne');
});

test('a price-list row becomes a tire', () => {
  const t = rowToTire({ sifra: 'X1', proizvodjac: 'Sava', model: 'Eskimo HP2', dimenzija: '205/55 R16 91H XL', sezona: 'zimska', cijena: '129,50', stanje: '4' });
  assert.equal(t.code, 'X1');
  assert.equal(t.brand, 'Sava');
  assert.equal(t.width, 205);
  assert.equal(t.season, 'zimske');
  assert.equal(t.price, 129.5);
  assert.equal(t.xl, true);
  assert.equal(t.speed, 'H');
  assert.equal(rowToTire({ code: '', size: '205/55 R16' }), null);
  assert.equal(rowToTire({ code: 'A', size: '???' }), null);
});
