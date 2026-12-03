import { readFile } from 'node:fs/promises';
import { isInsidePublishedExtent, worldTileToMapSquare } from '../src/coordinates/explv-tms-v1.mjs';

const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const locations = await read('../data/locations/settlements.json');
const manifest = await read('../data/manifests/world-data.json');
const connections = await read('../data/connections/connections.json');
const regions = await read('../data/regions/regions.json');
const ids = new Set();
const names = new Set();
const errors = [];
for (const place of locations.locations ?? []) {
  if (!place.id || ids.has(place.id)) errors.push(`duplicate/missing location id: ${place.id}`);
  if (!place.name || names.has(place.name.toLowerCase())) errors.push(`duplicate/missing location name: ${place.name}`);
  ids.add(place.id); names.add(place.name?.toLowerCase());
  if (!Number.isInteger(place.x) || !Number.isInteger(place.y)) errors.push(`non-integer tile coordinate: ${place.id}`);
  else if (!isInsidePublishedExtent({x:place.x,y:place.y})) errors.push(`outside pinned map extent: ${place.id}`);
  if (!regions.regions.some(region => region.name === place.region)) errors.push(`unknown region for ${place.id}: ${place.region}`);
  if (place.plane !== undefined && place.plane !== 0) errors.push(`settlement must explicitly use surface plane 0: ${place.id}`);
  if (place.x !== undefined && place.y !== undefined && place.mapSquare) {
    const square = worldTileToMapSquare({x:place.x,y:place.y});
    if (square.id !== place.mapSquare) errors.push(`map-square mismatch: ${place.id}`);
  }
}
for (const edge of connections.connections ?? []) {
  if (!edge.id || !edge.from || !edge.to || !edge.kind || !edge.source) errors.push(`incomplete connection: ${edge.id}`);
}
if (manifest.tileLayout !== 'explv-tms-v1' || !manifest.tileVersion) errors.push('missing pinned tile layout/version');
if (errors.length) { console.error(errors.join('\n')); process.exitCode=1; }
else console.log(`World data valid: ${ids.size} locations, ${regions.regions.length} regions, ${connections.connections.length} verified connections; tile set ${manifest.tileVersion}.`);
