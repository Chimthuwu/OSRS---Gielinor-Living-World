# Gielinor: The Living World

Unofficial OSRS geographical explorer. The current build establishes the accurate 2D world foundation before adding cache-derived 3D terrain.

## Run

Open `index.html` in a modern browser. The map requires an internet connection for Leaflet and the pinned tile service. For best browser compatibility, serve the folder with any static HTTP server.

## Test coordinate transforms

Requires Node.js 18+:

```sh
npm test
```

## Current implementation

- Pinned `explv-tms-v1` compact tile layout and cache version `2740-07d92fc06f50`.
- Four plane selector.
- Full-world map pan/zoom.
- Coordinate inspection and map-square grid.
- Search by indexed settlement name or exact `x, y[, plane]`.
- Curated settlement/landmark pins with published tile coordinates.
- Coordinate adapter and unit tests separated from the UI.

## Important limitations

- This is not yet a 3D terrain renderer. Do not simulate height by distorting the map image.
- Named pins are based on the published OSRSMap index and must be checked against the exact cache revision before they are promoted to verified cache-derived POIs.
- Plane tiles may have sparse coverage; missing tile data is not proof that a location does not exist.
- No cache, XTEA keys, extracted proprietary assets or Jagex game data are included.
- Public redistribution of cache-derived imagery/assets requires a rights and upstream-terms review.

## Data layout

- `src/coordinates/explv-tms-v1.mjs`: isolated map coordinate adapter.
- `data/locations/settlements.json`: sourced starter location index.
- `tests/coordinates.test.mjs`: transform regression tests.
- `IMPLEMENTATION.md`: architecture and pipeline specification.
