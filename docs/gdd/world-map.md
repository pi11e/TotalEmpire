# World map

## Model

The world is a **graph of regions**, not a raster of country borders.

- A **region** is the atomic unit of ownership, income, and army presence.
- Every region has exactly one **capital**. In v1 the capital is a property of the region, not a separately capturable location.
- **Auxiliary locations** (ports, forts, secondary cities) are explicitly out of v1 scope; the schema must not prevent adding them later.
- Factions own zero or more regions. A minor faction holding a single region is fully supported.

## Data shape

The authoritative schema is in `docs/tech/data-model.md`. Briefly: each region definition carries a stable `id`, display `name`, land `neighbors`, hand-authored `seaNeighbors`, terrain tags, and base economy values. Runtime state holds owner, stationed units, and development level separately from the definition.

## Adjacency

- **Land neighbours** are authored explicitly in map data. A later import pipeline may derive them from TopoJSON topology, but the runtime never computes adjacency from geometry.
- **Sea lanes** are always hand-authored as pairs of port regions. Deriving sea adjacency from a shared coastline is incorrect and must not be used.
- Movement consumes one adjacency edge per order in v1; land and sea edges are equivalent at the rule level. Naval transport rules beyond that are `[TBD]`.

## Scale and authoring

- v1 target: roughly **40-50 regions** worldwide (RISK's 42 is the reference point), distributed so minor factions have meaningful starts. The M1 fixture is smaller (~10-12) and uses the same schema.
- The initial map is hand-authored JSON matching the game schema. Real-world geodata (Natural Earth, GeoJSON, mapshaper) is an **optional later import pipeline**, never an M1 dependency. See `docs/research/sources.md`.
- Region shapes are gameplay-driven. No attempt to reproduce modern or 19th-century borders: Russia-sized and Luxembourg-sized territories are both rejected in favour of comparable, playable regions.

## Acceptance

- Every region has a unique id, a capital property, and a non-empty neighbour list.
- All adjacency edges are symmetric: A lists B if and only if B lists A.
- The graph is connected: every region is reachable from every other via land/sea edges.
- Region count and faction starting positions are recorded in the map fixture, not duplicated here.
