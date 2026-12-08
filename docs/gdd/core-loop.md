# Core loop

## Shape

`Campaign → Round → (one Turn per living faction in fixed order) → next Round → Campaign`

A campaign runs on **rounds**. Within a round, every living faction takes one **turn** in a fixed order. Only the active faction acts during its turn. There is no real-time layer in v1.

**Decision:** alternating turns (Q-01 in `NEXT-STEPS.md`, D-008 in `docs/planning/decisions.md`). This supersedes the earlier simultaneous-orders assumption.

## Terms

- **Turn** — one faction's active phase: Income → Orders → Resolve → Upkeep → Victory check → Event log → Advance.
- **Round** — one turn for every living faction. A round advances when the last faction's turn ends.

## Turn phases

| Phase | Who acts | What changes |
|-------|----------|--------------|
| 1. Turn start | Active faction only | Its owned regions yield Gold and Manpower (development modifies yield); inactive units become ready; per-region recruit and move counters reset. |
| 2. Orders | Active faction only | Commands are collected and validated. Only the active faction may issue commands. No state mutation here. |
| 3. Resolve | Simulation | Active faction's valid orders: recruitment/development, then movement, then combat against resident hostile stacks, then occupation. |
| 4. Upkeep | Simulation | Active faction's units consume Gold. Shortfall handling is `[TBD]`. |
| 5. Victory check | Simulation | Evaluate win/lose conditions and set `status`. |
| 6. Event log | Simulation | Append a structured record tagged with the active faction. |
| 7. Advance | Simulation | Move to the next living faction in `turnOrder`; wrap to the next round. |

Phase order is a contract: `docs/tech/simulation.md` implements exactly this sequence, and tests assert it.

## Turn order

Fixed at game creation from faction definition order and stored in `GameState.turnOrder`. Eliminated factions are skipped but never removed from the order. Player and AI factions use exactly the same pipeline; the only difference is who supplies the commands.

## Player verbs (v1)

- Recruit units in an owned region.
- Develop a region to increase its future yield.
- Move an army along one adjacency edge (land or sea).
- Attack an adjacent hostile region — the same order as movement; destination ownership decides whether combat occurs.
- End turn; save and load a campaign.

## Victory / defeat

Controlling every capital wins; losing all regions loses (Q-02, D-009). No score or turn-limit win in v1.

## Order commitment

Orders are validated and their costs are shown as spent when they are queued, not only at the end of the turn. If a faction cannot afford an order at the moment it is issued, the order is refused immediately. Income due this turn is treated as available when orders are composed; canonical resolution still credits income first and then applies the queued orders, so the two paths agree.

## Determinism contract

- One turn is a pure function: `resolveTurn(state, commands, seed) → { state, events }`.
- The same state, commands, and seed produce the same result, including which faction acts next.
- All randomness is drawn from the seeded RNG carried in state.
