import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isInsidePublishedExtent, worldTileToMapSquare } from '../src/coordinates/explv-tms-v1.mjs';

const locations = JSON.parse(await readFile(new URL('../data/locations/settlements.json', import.meta.url)));
const regions = JSON.parse(await readFile(new URL('../data/regions/regions.json', import.meta.url)));

test('published settlement index has unique IDs and names', () => {
  const ids = locations.locations.map(x => x.id);
  const names = locations.locations.map(x => x.name.toLowerCase());
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(names).size, names.length);
});

test('all indexed settlements lie inside the pinned tile extent', () => {
  for (const place of locations.locations) {
    assert.ok(isInsidePublishedExtent({x:place.x,y:place.y}), place.name);
    assert.ok(Number.isInteger(place.x) && Number.isInteger(place.y), place.name);
    assert.ok(regions.regions.some(region => region.name === place.region), place.name);
    assert.equal(place.plane ?? 0, 0);
  }
});

test('map-square identifiers are deterministic for every indexed settlement', () => {
  for (const place of locations.locations) {
    const square=worldTileToMapSquare({x:place.x,y:place.y});
    assert.equal(square.id, (square.regionX<<8)|square.regionY);
  }
});
