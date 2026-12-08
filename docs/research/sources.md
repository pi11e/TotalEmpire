# Research sources

Reference notes for design. `[FACT]` means verified about the referenced work; `[ASSUMPTION]` means our inference; `[TBD]` means open. These are notes, not design authority — the GDD is the authority.

## RISK

- `[FACT]` A board of roughly 42 territories; armies move between adjacent territories; combat is dice-based; ownership changes on conquest.
- `[ASSUMPTION]` The legible region-graph core is a good fit for a grand strategy metagame, but dice-driven chance alone is too thin for our game.
- `[TBD]` Whether to keep card-like reinforcement mechanics. Currently not planned.

## Total War: Empire

- `[FACT]` A turn-based campaign map with factions, regional economy, diplomacy, and armies; an 18th-century setting with gunpowder and naval warfare.
- `[ASSUMPTION]` The strategic layer — not the tactical battles or strict historicity — is what we want to emulate.
- `[TBD]` How much diplomatic flavour carries into v1. Currently stubbed.

## Geodata tooling (later import, not M1)

- `[FACT]` Natural Earth publishes free, public-domain country and subnational boundary data (for example Admin 0 at 1:110m).
- `[FACT]` `mapshaper` simplifies and merges polygons and can convert downloads to GeoJSON; TopoJSON can represent shared topology for neighbour derivation.
- `[ASSUMPTION]` Real borders need simplification and region merging before they are playable territories.
- `[TBD]` Whether an import pipeline is worth building at all versus hand-authoring the final ~40-50 region map.
