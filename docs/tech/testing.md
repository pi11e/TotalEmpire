# Testing

## Runner

Node's built-in test runner over `src/**/*.test.ts` (`node --test`) with native TypeScript type stripping on Node 24. No test-framework dependency in v1.

**Convention:** relative imports include the `.ts` extension (`./state.ts`). Node's loader does no extension resolution; extensionless imports pass under Vite but fail under `node --test`. Avoid TypeScript syntax that type stripping cannot erase (enums, namespaces, parameter properties); if that becomes limiting, switch the runner to Vitest and record the decision in `docs/planning/decisions.md`.

## Commands (introduced with the M1 toolchain)

- `npm test` — all tests.
- `npm run typecheck` — `tsc --noEmit`, the type gate.
- `npm run build` — typecheck, then production bundle.
- Single file: `node --test src/sim/combat.test.ts`.

## Required coverage

- **Golden sim tests:** fixed seed plus fixed command log yields an exact final state and event list.
- **Combat resolver tests:** fixed inputs yield an exact `CombatResult`; invariants hold (losses no greater than committed units, capture only on an attacker win).
- **Map fixture validation:** symmetric adjacency, connected graph, unique ids, every region has a capital property.
- **Save round-trip:** `deserialize(serialize(state))` deep-equals `state`; unknown versions are rejected.
- **Determinism:** identical inputs twice produce byte-identical serialized state.

## Rules

- Tests exercise `src/sim/` without importing `src/ui/`. If a test needs the DOM, the rule is in the wrong layer.
- Add tests in the same slice as the rule they cover. Do not defer them to a cleanup phase.
