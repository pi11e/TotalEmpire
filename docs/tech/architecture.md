# Architecture

## Layers

| Directory | Responsibility | May import |
|-----------|----------------|------------|
| `src/sim/` | Pure deterministic rules, commands, combat resolver, serialization | `src/sim/`, static types from `src/data/` |
| `src/data/` | Map fixture and static content definitions (JSON/TS data) | nothing |
| `src/ui/` | Rendering, input, panels | types from `src/sim/` and `src/data/` |
| `src/app/` | Wiring: create state, dispatch commands, re-render | all |

`src/sim/` must never import a DOM, browser, or engine API. That is what makes the rules portable to Steam/mobile later.

## Data flow

`UI → Command → resolveTurn(state, commands, seed) → { state, events } → UI`

State is immutable from the UI's perspective: the UI sends commands and re-renders from the returned state. There is no direct mutation path.

## Public simulation API (contract)

```ts
createInitialState(map: MapDef, seed: number): GameState
validateCommands(map: MapDef, state: GameState, commands: Command[]): ValidationResult
resolveTurn(map: MapDef, state: GameState, commands: Command[]): { state: GameState; events: TurnEvent[] }
serialize(state: GameState): SaveFile
deserialize(save: SaveFile): GameState
```

`MapDef` is passed explicitly because runtime state stores only dynamic data; the map stays swappable and the sim stays pure. Signatures are refined in `docs/tech/simulation.md`; this table defines the boundaries.

## Portability

Keep rules as plain TypeScript with no browser globals. A later desktop/mobile shell can run the same `src/sim/` via Tauri, Electron, or Capacitor. If an engine front-end is chosen instead, the `docs/gdd/` specs are the contract to reimplement against.
