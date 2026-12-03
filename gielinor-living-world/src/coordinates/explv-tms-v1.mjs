/** Coordinate adapter for collisionlab/osrs-tiles explv-tms-v1.
 * At zoom 8, tile (c,r) represents map square (15+c, 19+r).
 * World tile origin is therefore x=960, y=1216.
 * Leaflet CRS.Simple uses [lat,lng] as [mapY,mapX].
 */
export const LAYOUT = Object.freeze({
  id: 'explv-tms-v1',
  tileSize: 256,
  nativeZoom: 8,
  originWorldTile: Object.freeze({ x: 960, y: 1216 }),
  mapSquareOrigin: Object.freeze({ x: 15, y: 19 }),
  worldExtent: Object.freeze({ minX: 960, maxX: 4031, minY: 2048, maxY: 4223 }),
});

export function worldTileToLeaflet({ x, y }) {
  return [(y - LAYOUT.originWorldTile.y) / 64, (x - LAYOUT.originWorldTile.x) / 64];
}

export function leafletToWorldTile({ lat, lng }) {
  return {
    x: Math.floor(LAYOUT.originWorldTile.x + lng * 64),
    y: Math.floor(LAYOUT.originWorldTile.y + lat * 64),
  };
}

export function worldTileToMapSquare({ x, y }) {
  const regionX = x >> 6;
  const regionY = y >> 6;
  return { regionX, regionY, id: (regionX << 8) | regionY };
}

export function worldTileToZoom8Tile({ x, y }) {
  return { x: (x >> 6) - 15, y: (y >> 6) - 19 };
}

export function isInsidePublishedExtent({ x, y }) {
  const e = LAYOUT.worldExtent;
  return x >= e.minX && x <= e.maxX && y >= e.minY && y <= e.maxY;
}


/** Convert Leaflet CRS.Simple's negative tile Y to the compact TMS south-origin row.
 * CRS.Simple projects north/up to negative pixel Y, so Leaflet tile rows are -1, -2, ...
 * The published compact matrix counts rows from the south starting at zero.
 */
export function leafletTileYToCompactTmsRow(leafletTileY) {
  return -leafletTileY - 1;
}
