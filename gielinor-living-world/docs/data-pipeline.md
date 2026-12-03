# World data pipeline

## Runtime data contract

The static atlas loads its named-location catalogue from `data/locations/settlements.json`. Region navigation metadata and the cache/tile version are kept in separate versioned JSON files. This keeps source data reviewable and stops UI code from silently becoming the source of truth.

## Current data status

- **Map imagery:** pinned to tile pipeline release `2740-07d92fc06f50`, supplied by collisionlab/osrs-tiles.
- **Named settlements:** 22 published coordinates indexed from OSRSMap; they are explicitly labelled published-coordinate and require validation against the pinned cache before being called cache-verified.
- **Region focus points:** curated navigation anchors only. They are not region boundary polygons.
- **Connections:** intentionally empty until cache-derived entrances/transports are extracted and reviewed.
- **Quest/resource/NPC/object placements:** not yet published as authoritative datasets.

## Extraction path

1. Acquire an OSRS cache through a permitted source on a maintainer-controlled machine.
2. Record cache build, retrieval date and SHA-256 hashes. Keep raw cache and XTEA keys out of Git.
3. Use a pinned RuneLite cache toolchain to export map-square terrain, object definitions, object placements, tile settings and terrain heights. The OSRS Wiki map tooling documents a cache-to-map export flow; collisionlab/osrs-tiles documents the tile rendering pipeline.
4. Normalize exports into the project's stable world-tile schema: integer x/y, plane, map-square ID, object/definition IDs and provenance.
5. Validate against the pinned tile layout and known coordinate fixtures.
6. Publish immutable JSON and update the manifest only after validation passes.

## Upstream references

- https://github.com/osrs-wiki/osrs-wiki-maps
- https://github.com/collisionlab/osrs-tiles
- https://github.com/vlensys/osrs-browser
- https://github.com/osrs-rs/rs-cache

These projects are implementation references, not permission to redistribute Jagex game data. Review every upstream licence and Jagex policy before publishing derived game assets.

## Commands

- `npm test` — coordinate and data regression tests.
- `npm run validate:data` — validate IDs, coordinate extent, region references, connection records and pinned tile manifest.
