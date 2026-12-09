# Combat resolution

## The seam

Combat is resolved through a **versioned interface**, not inline rules. This is the single most important architectural decision for a future tactical layer.

```ts
interface CombatResolver {
  version: number
  resolve(input: CombatInput, rng: SeededRng): CombatResult
}

interface CombatInput {
  seed: number
  attacker: UnitStack
  defender: UnitStack
  defenderIsCapital: boolean
  terrain: TerrainTag
}

interface CombatResult {
  attackerLosses: UnitStack
  defenderLosses: UnitStack
  winner: 'attacker' | 'defender'
  regionCaptured: boolean
  attackerScore: number
  defenderScore: number
  attackerRoll: number
  defenderRoll: number
  terrain: TerrainTag
  defenderIsCapital: boolean
}
```

The score fields are part of the contract so the UI can explain a battle: base strength, terrain and capital modifiers, and the seeded dice roll. Survivors are derived as committed units minus losses; they are not stored separately in the result. Field names are finalised when `src/sim/` is implemented; the contract shape above is authoritative for v1.

## v1 implementation

- A deterministic dice-roll / score-comparison resolver: unit attack and defense values plus terrain and capital modifiers produce a score; the seeded RNG adds bounded variance; the higher score wins.
- Score formula (v1): `base = sum(unitCount * unitAttackOrDefense)`. `modified = floor(base * terrainPercent / 100)` and defender also applies capital modifier when defending its capital (`floor(modified * capitalPercent / 100)`). `roll` is a seeded integer in `[-variance, +variance]` where `variance = max(1, floor(base * 15 / 100))`. Final score = `modified + roll`. Higher score wins; ties favour the defender.
- Losses are outcome-based (no fixed pre-committed attacker loss). Each side's loss rate is `clamp(floor(opponentScore * 100 / max(1, ownScore + opponentScore)), 0, 100)` applied to its committed stack (rounded up by unit count). This means an unopposed/undefended capture causes no attacker losses; stronger opposition causes higher losses.
- The UI must show this breakdown (base, modifiers, roll range/result, final score) and estimated loss range before commit. Before committing an attack order, the UI shows a battle estimate with score/loss ranges (no RNG consumed); the actual roll happens only when the turn resolves.
- Every outcome is expressible as `CombatResult` �?" no animation state, scene graph, or timing.
- A future tactical battle mode implements the same interface. Callers and tests do not change.
- If the defender wins, surviving attackers retreat to the origin region of the move order. If the origin is no longer owned by the attacking faction, the survivors are lost (Q-07, D-013).
- Provisional balance constants live in `src/sim/combat.ts`, not in this document.

## Determinism and tests

- Randomness comes only from the injected `rng`. No `Math.random()`, `Date.now()`, wall clock, or iteration-order dependence.
- Golden tests: fixed seed plus fixed input yields an exact `CombatResult`.
- Invariants: losses never exceed committed units; `regionCaptured` is true only when the attacker wins; replay reproduces the result exactly.
