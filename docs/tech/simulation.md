# Simulation

## Contract

`resolveTurn(map, state, commands, options?)` is pure: it returns a new `GameState` plus a `TurnEvent[]` and never mutates its arguments. It resolves exactly one faction's turn. Static definitions come from `MapDef`, passed explicitly; randomness comes from `state.seed`. `options.preview` applies orders only — no turn start, upkeep, victory check, or advance — so the UI can validate and deduct costs as orders are queued.

`startFactionTurn(map, state)` performs the turn-start step on a clone without orders; the UI uses it to display resources that include income and newly ready units.

`estimateBattle(map, attacker, defender, terrain, defenderIsCapital)` is a pure helper that returns the deterministic score components and dice range for a hypothetical battle. It must not consume RNG and must use the same formula/constants as the combat resolver.

## Resolution order (must match `docs/gdd/core-loop.md`)

1. **Turn start** — for each region owned by the active faction, in definition order: add income, promote `inactive` into `units`, reset `recruitedThisTurn` and `movedThisTurn`. Skipped in preview mode.
2. **Validate** — reject commands whose `faction` is not `activeFaction`, and any other invalid command, with stable error codes. Record rejections as `REJECTED` events.
3. **Apply orders** — process valid commands in submission order. `RECRUIT` costs resources and adds to `inactive` within the region's cap; `DEVELOP` applies immediately; `MOVE` takes only ready units, sets the source's `movedThisTurn`, and queues resolution.
4. **Movement** — apply queued moves. Destination ownership decides: friendly merges, unowned occupies, hostile calls `CombatResolver.resolve`. Arriving units go to `inactive`; a change of owner clears the previous inactive pool and stamps `conqueredRound`.
5. **Upkeep** — deduct upkeep for the active faction's units. Shortfall handling is `[TBD]`.
6. **Victory check** — evaluate conditions and set `status`.
7. **Events** — return the ordered event list, each tagged with the acting faction.
8. **Advance** — increment `turn`; move `activeFactionIndex` to the next living faction in `turnOrder`, incrementing `round` on wrap.

Determinism requires fixed iteration order everywhere. Iterate `MapDef.regions` and `MapDef.factions` in array order; never depend on hash order or object key insertion for gameplay decisions.

## RNG

- A seeded PRNG (e.g. mulberry32) whose state is the integer `GameState.seed`, advanced and written back on each draw. Expose it as `SeededRng` with a single `next(): number` method.
- Every consumer receives the RNG explicitly. There is no module-level randomness.
- `[TBD]` whether each round derives a fresh sub-seed or continues one stream. Decide before writing golden tests.

## Save / replay

- `serialize` writes `{ version, state }`; `deserialize` rejects unknown versions.
- Saving mid-round must preserve `turn`, `round`, `turnOrder`, and `activeFactionIndex` — the next acting faction is part of the state.
- Replay = initial state + seed + ordered command log. Golden tests use this to assert identical final states.
- Command logs are also the future network and AI parity mechanism. Do not bypass them for convenience.
