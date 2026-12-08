# Data model

This is the authoritative schema. Other docs describe behaviour and must not redefine these fields.

## Identifiers

`FactionId`, `RegionId`, and `UnitTypeId` are opaque non-empty strings. IDs are stable and never reused.

## Definitions (static content, `src/data/`)

```ts
type TerrainTag = 'plains' | 'forest' | 'mountain' | 'coast' | 'desert'

interface RegionDef {
  id: RegionId
  name: string
  neighbors: RegionId[]       // land adjacency; symmetric
  seaNeighbors: RegionId[]    // hand-authored sea lanes; symmetric
  terrain: TerrainTag
  baseGold: number
  baseManpower: number
}

interface FactionDef {
  id: FactionId
  name: string
  color: string               // hex; view metadata only
  isPlayer: boolean
  startingRegions: RegionId[]
  startingGold: number
  startingManpower: number
}

interface UnitDef {
  id: UnitTypeId
  name: string
  attack: number
  defense: number
  goldCost: number
  manpowerCost: number
  upkeep: number
}

interface MapDef {
  id: string
  regions: RegionDef[]
  factions: FactionDef[]
  units: UnitDef[]
}
```

## Runtime state (`src/sim/`)

```ts
type UnitStack = Record<UnitTypeId, number>   // count per unit type; 0 when absent

interface RegionState {
  id: RegionId
  owner: FactionId | null
  units: UnitStack              // ready units
  inactive: UnitStack           // recruits and arrivals, ready at next turn start
  development: number
  recruitedThisTurn: number
  movedThisTurn: boolean
  conqueredRound: number        // round ownership last changed; 0 if never
}

interface FactionState {
  id: FactionId
  gold: number               // may be negative after unpaid upkeep
  manpower: number
}

type CampaignStatus = 'playing' | 'won' | 'lost'

interface GameState {
  version: number                  // save-schema version
  seed: number                     // current RNG state
  turn: number                     // monotonic count of faction-turns
  round: number                    // count of full cycles through turnOrder
  turnOrder: FactionId[]           // fixed at creation; eliminated factions stay in it
  activeFactionIndex: number       // index into turnOrder
  regions: Record<RegionId, RegionState>
  factions: Record<FactionId, FactionState>
  status: CampaignStatus
}
```

`activeFaction` is derived as `turnOrder[activeFactionIndex]`; do not store it separately. `turn` and `round` are distinct quantities and both advance in the Advance phase.

## Commands and results

```ts
type Command =
  | { type: 'RECRUIT'; faction: FactionId; region: RegionId; unit: UnitTypeId; count: number }
  | { type: 'MOVE'; faction: FactionId; from: RegionId; to: RegionId; units: Partial<UnitStack> }
  | { type: 'DEVELOP'; faction: FactionId; region: RegionId }

interface ValidationResult {
  valid: boolean
  errors: string[]            // stable codes, not prose
}

interface TurnEvent {
  turn: number
  faction: FactionId          // who acted
  kind: string                // stable code: INCOME, RECRUIT, DEVELOP, MOVE, COMBAT, UPKEEP, VICTORY, REJECTED
  data: Record<string, number | string>
}
```

## Save files

`SaveFile = { version: number; state: GameState }`. The version increments whenever the serialized shape changes; migrations are appended here and never applied silently in `deserialize`. Unknown versions are rejected with a stable error.

## Rules that prevent drift

- Balance numbers (yields, costs, stats) live only in `MapDef` data under `src/data/`. This document defines types, not values.
- `color` is view metadata; no game rule may depend on it.
- Region `neighbors` and `seaNeighbors` must be symmetric. The map fixture is validated at load.
- A command from a faction other than the active one is invalid; validation uses a stable error code.
