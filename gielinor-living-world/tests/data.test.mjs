import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isInsidePublishedExtent, worldTileToMapSquare } from '../src/coordinates/explv-tms-v1.mjs';
const locations=JSON.parse(await readFile(new URL('../data/locations/settlements.json',import.meta.url)));
const regions=JSON.parse(await readFile(new URL('../data/regions/regions.json',import.meta.url)));
test('published settlement index has unique IDs and names',()=>{
 const ids=locations.locations.map(x=>x.id), names=locations.locations.map(x=>x.name.toLowerCase());
 assert.equal(new Set(ids).size,ids.length); assert.equal(new Set(names).size,names.length);
});
test('all indexed settlements lie inside pinned extent and reference a known region',()=>{
 for(const p of locations.locations){assert.ok(isInsidePublishedExtent({x:p.x,y:p.y}),p.name);assert.ok(Number.isInteger(p.x)&&Number.isInteger(p.y),p.name);assert.ok(regions.regions.some(r=>r.name===p.region),p.name);assert.equal(p.plane??0,0);}
});
test('map-square identifiers are deterministic',()=>{
 for(const p of locations.locations){const s=worldTileToMapSquare({x:p.x,y:p.y});assert.equal(s.id,(s.regionX<<8)|s.regionY);}
});
