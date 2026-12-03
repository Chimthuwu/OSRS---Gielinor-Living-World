# Gielinor: The Living World — Implementation specification

## Product definition

An unofficial, browser-based OSRS world explorer. The canonical geography is derived from Old School RuneScape game-cache map data. The first release is a full-world, multi-plane cartographic viewer with a Misthalin showcase. Three-dimensional terrain is a separate presentation layer and must never become the source of geographical truth.

## Non-goals for v0.1

- No game-client automation, login, account credentials or interaction with a live game client.
- No invented or approximate geography presented as authoritative.
- No complete 3D recreation of every building in the first milestone.
- No claiming dynamic weather or NPC simulation is part of OSRS itself; these are optional presentation effects.

## Architecture

### Runtime application

- React + TypeScript for application shell, panels, state and accessibility.
- Leaflet (or a custom WebGL slippy-map renderer) for the accurate tiled map, pan, zoom, coordinate inspection and plane selection.
- Three.js for a separate terrain/diorama renderer, introduced after coordinate and elevation data are validated.
- IndexedDB for user bookmarks, visibility preferences, saved routes and local annotations.
- Cloudflare Pages for static hosting; Workers only when remote data aggregation or controlled caching becomes necessary.

### Proposed repository structure

```text
 gielinor-living-world/
 ├─ apps/
 │  └─ web/
 │     ├─ src/
 │     │  ├─ app/                 # routes, shell, global state
 │     │  ├─ components/          # panels, toolbar, search, controls
 │     │  ├─ map/                 # Leaflet/WebGL map, tile layers, CRS
 │     │  ├─ world3d/             # Three.js terrain, camera, lighting
 │     │  ├─ features/
 │     │  │  ├─ locations/        # location search and inspection
 │     │  │  ├─ layers/            # quests, transport, resources
 │     │  │  ├─ journeys/          # routes and transport graph
 │     │  │  └─ underground/       # planes, insets, entrances
 │     │  ├─ data/                # validated runtime data adapters
 │     │  ├─ storage/             # IndexedDB and preferences
 │     │  └─ styles/              # tokens and themes
 │     └─ public/
 ├─ packages/
 │  ├─ world-schema/              # shared TypeScript schemas
 │  ├─ coordinate-system/         # world ↔ map-square ↔ tile transforms
 │  ├─ map-data-client/           # manifests, tile URL resolution
 │  └─ world-graph/               # region and transport topology
 ├─ data/
 │  ├─ manifests/                 # immutable source/version manifests
 │  ├─ locations/                 # curated, source-backed POIs
 │  ├─ connections/               # entrances, links and transports
 │  └─ provenance/                # source, licence and review records
 ├─ tools/
 │  ├─ cache-ingest/              # controlled cache acquisition
 │  ├─ tile-build/                # renderer and tile pyramid
 │  ├─ extract/                   # objects, heights, planes, metadata
 │  └─ validate/                  # geometry, hashes and regression checks
 ├─ tests/
 │  ├─ coordinates/
 │  ├─ map-fixtures/
 │  └─ e2e/
 ├─ docs/
 │  ├─ data-provenance.md
 │  ├─ licensing.md
 │  └─ coordinate-system.md
 └─ README.md
```

## Geography and coordinate model

OSRS world coordinates use integer tile coordinates `(x, y, plane)`. Map squares are 64×64 tiles. A map-square identifier is derived from `(x >> 6, y >> 6)`. The map viewer must retain the source's declared tile origin, tile layout, row direction, zoom scheme and plane mapping in a versioned manifest.

Never scatter coordinate offsets through UI components. All conversions live in `packages/coordinate-system` and are tested with known source fixtures:

- world tile ↔ map square + local tile
- world tile ↔ rendered map pixel
- world tile ↔ slippy tile `(z, x, y)`
- plane-aware map bounds and inset transforms

The prototype currently uses the published `explv-tms-v1` layout documented by collisionlab/osrs-tiles. It assumes map-square origin `(15, 19)` at zoom 8 and uses TMS row addressing. This is a source-specific adapter, not a universal OSRS coordinate rule. Keep it behind a named adapter and validate every version's manifest before release.

## Data pipeline

1. **Acquire** a permitted OSRS cache snapshot and associated keys from a documented source. Record cache ID, revision, retrieval time and SHA-256 hashes. Never commit raw game caches or keys to the application repository.
2. **Decode** map squares, terrain underlays/overlays, object definitions, object placements, walls, tile settings, heights and plane visibility using pinned tooling versions.
3. **Render** source map imagery per plane. Keep the original/standard renderer output as a reference fixture. Produce separate derivative styles only if licensing permits.
4. **Tile** the full map into an immutable tile pyramid. Emit `manifest.json` and checksums; publish the manifest last so incomplete versions cannot be consumed.
5. **Extract metadata** into versioned JSON: locations, object placements, entrances, region bounds, map links, transport edges, quest/skill/resource markers where sourced.
6. **Curate** ambiguous region names and underground anchors with evidence and reviewer status. Unknowns remain explicitly unresolved; do not infer names from geometry alone.
7. **Validate** tile coverage, missing squares, all plane bounds, transform round-trips, object/marker positions, entrance connections and source-version consistency.
8. **Consume** immutable manifest URLs in the browser. Never silently switch a running client to an unvalidated tile/data version.

### Core schemas

```ts
type WorldTile = { x: number; y: number; plane: 0 | 1 | 2 | 3 };
type MapSquare = { x: number; y: number; plane: number };
type WorldLocation = {
  id: string;
  name: string;
  kind: string;
  tile: WorldTile;
  regionId?: string;
  source: { dataset: string; version: string; evidence: string[] };
  confidence: 'verified' | 'curated' | 'unresolved';
};
type WorldConnection = {
  id: string;
  from: WorldTile;
  to: WorldTile;
  kind: 'entrance' | 'stairs' | 'ladder' | 'portal' | 'transport' | 'map-link';
  direction: 'both' | 'forward' | 'reverse';
  requirements?: string[];
  source: { dataset: string; version: string; evidence: string[] };
};
```

## Rendering strategy

### Stage A — authentic 2D map foundation

- Use actual cache-derived tiles with the source's exact coordinate layout.
- Keep the map imagery as the canonical geographic surface.
- Support pan, zoom, map bounds, search, click-to-inspect and plane switching.
- Render markers as separate vector layers, not baked into base imagery.
- Provide explicit attribution and a version/source panel.

### Stage B — elevation-aware 2.5D

- Extract per-tile height values and terrain classes.
- Convert tile heights into a mesh with a controlled vertical exaggeration.
- Use the 2D map as a draped texture or material reference.
- Keep roads, coastlines and region edges aligned to source tile coordinates.
- Add orthographic/isometric camera modes and transitions back to the flat map.

### Stage C — 3D landmarks and environment

- Build original low-poly/faithful landmark meshes only for selected showcase locations.
- Place every mesh using verified world coordinates and source-derived orientation/footprint data.
- Add water, vegetation, ambient particles and lighting as independent layers.
- Avoid inventing structures where source object data is missing. Mark handmade scenery as illustrative.

### Performance requirements

- Load map tiles on demand; never load the whole world at native resolution at once.
- Use LOD for terrain meshes and landmark geometry.
- Keep 3D meshes partitioned by map square/region for frustum culling and streaming.
- Use instancing for repeated vegetation and props.
- Target 60 FPS on mid-range desktop hardware in map mode; degrade particle and shadow quality before compromising geography.
- Dispose GPU resources when region chunks unload.

## First playable prototype

`index.html` is a single-file proof of interaction using Leaflet and a published, immutable map-tile version. It demonstrates:

- Full-world map pan and zoom.
- Region navigation shortcuts for the Misthalin showcase.
- Plane selector (0–3).
- Coordinate grid toggle.
- Cursor world-tile coordinate readout.
- Click-to-inspect tile and copy coordinates.
- Source/version attribution and map loading status.

It is a playable map foundation, not the finished 3D environment. The prototype depends on external CDN and tile-host availability. If the tiles fail, the application reports that state rather than substituting fabricated geography.

## Acceptance criteria for v0.1

1. Full-world surface map loads from a pinned manifest-backed tile version.
2. Pan and zoom remain within the declared world extent.
3. Plane selector switches to the corresponding plane tile path and reports missing coverage clearly.
4. Coordinate transform tests round-trip known world tiles through map square and rendered tile coordinates.
5. Clicking the map reports stable `(x, y, plane)` coordinates.
6. Region navigation never claims a shortcut anchor is an exact POI coordinate.
7. Tile/data version and attribution are visible.
8. No invented marker, location or underground connection is presented as verified.
9. Keyboard and reduced-motion accessibility are supported in the production app.
10. Public distribution is blocked pending review of Jagex game-data rights, tile-host terms and third-party renderer licences.

## Licensing and distribution gate

The tile-pipeline repository explicitly distinguishes open-source tooling from Jagex-owned game imagery and cautions against public redistribution without clearance. Treat cache-derived map imagery and extracted game assets as rights-sensitive. Review Jagex policies, the tile host's terms, RuneLite's BSD-2-Clause licence and all upstream component licences before publishing. This prototype requests tiles from the external host; it does not bundle or redistribute them.
