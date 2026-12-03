import test from 'node:test';
import assert from 'node:assert/strict';
import { worldTileToLeaflet, leafletToWorldTile, worldTileToMapSquare, worldTileToZoom8Tile, isInsidePublishedExtent } from '../src/coordinates/explv-tms-v1.mjs';

test('known coordinates round-trip through Leaflet CRS.Simple', () => {
  for (const point of [{x:3222,y:3218},{x:3212,y:3423},{x:3164,y:3487},{x:2965,y:3380}]) {
    const [lat,lng] = worldTileToLeaflet(point);
    assert.deepEqual(leafletToWorldTile({lat,lng}), point);
  }
});

test('map square and zoom-8 tile transforms agree with pinned layout', () => {
  assert.deepEqual(worldTileToZoom8Tile({x:960,y:1216}), {x:0,y:0});
  assert.deepEqual(worldTileToMapSquare({x:960,y:1216}), {regionX:15,regionY:19,id:(15<<8)|19});
  assert.deepEqual(worldTileToZoom8Tile({x:3222,y:3218}), {x:35,y:31});
});

test('published world extent includes OSRS settlement examples', () => {
  for (const point of [{x:3222,y:3218},{x:3212,y:3423},{x:3685,y:3477}]) assert.equal(isInsidePublishedExtent(point), true);
  assert.equal(isInsidePublishedExtent({x:100,y:100}), false);
});
