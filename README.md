# TotalEmpire

Single-player, turn-based grand strategy set in an alternate 19th century. Guide a faction across a global map of regions — build economic and military power, move armies along land and sea routes, and take territory from rival factions. Minor factions are a first-class way to play.

**Development style:** spec-driven. Specs are the source of truth; code is derived from them. See `AGENTS.md`.

**Live build:** https://pi11e.github.io/TotalEmpire/ — GitHub Pages deploys `dist/` from the `main` branch via `.github/workflows/deploy.yml`.

**Current status:** M1.5 implemented — a playable 12-region global slice with alternating turns, tempo rules (recruit caps, next-turn readiness, arrival rest, one move per region), seeded auto-resolved combat with a battle report, economy, AI factions, and save/load. Automated checks pass; human playtest is pending. See `NEXT-STEPS.md`.

## Docs

| Path | Contents |
|------|----------|
| `NEXT-STEPS.md` | Current milestone, ordered next actions, blockers, backlog — updated every iteration |
| `AGENTS.md` | Agent rules, doc ownership, non-negotiables, iteration loop |
| `docs/vision.md` | Pillars, non-goals, references |
| `docs/gdd/` | Game rules: core loop, world map, economy, military, combat resolution, AI/diplomacy/UI |
| `docs/tech/` | Architecture, data model, simulation contract, testing |
| `docs/planning/roadmap.md` | Phases, acceptance checks, Design/human vs AI/coding split |
| `docs/planning/decisions.md` | Append-only decision log |
| `docs/planning/process.md` | Why the spec-driven loop is shaped this way |
| `docs/planning/m1-fixture.md` | Proposed 12-region global board and minor-faction starts (awaiting approval) |
| `docs/research/sources.md` | Reference notes with fact/assumption labels |

## Running it

- `npm install` — install dependencies.
- `npm run dev` — start the Vite dev server.
- `npm test` — run the test suite (`node --test` over `src/**/*.test.ts`).
- `npm run typecheck` — `tsc --noEmit`.
- `npm run build` — typecheck and bundle to `dist/`.
- Single test file: `node --test src/sim/combat.test.ts`.

The map shows game-shaped region polygons over an ocean graticule, a faction legend, and a HUD with Gold, Manpower, income/upkeep, and turn information. Select a region, queue recruit/develop/move orders, then press **End turn**. For a partial move, enter counts next to each unit type and use **Move chosen units**; **Move all units** sends the whole stack. Recruitment is capped at one unit per development level; freshly captured regions can recruit only one unit per turn. New recruits and arriving troops become ready at the start of your next turn, and each region may make one move or attack per turn. AI factions act automatically until your next turn. **Save** and **Load** use browser localStorage; **Restart game** resets the campaign without deleting the save.
