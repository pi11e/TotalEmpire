# Next Steps

This is the project's working memory. It is updated in **every** iteration — code, docs, or research. If work was done and this file was not touched, the iteration is incomplete. See `AGENTS.md` for the iteration loop.

**Current milestone:** M1.5 — Tempo rules and battle reporting (implemented, playtest pending)
**Status:** Agreed rules implemented and tested; waiting on a human playtest to confirm the balance feels deliberate
**Last updated:** 2026-12-08

## Next actions (ordered)

- [ ] **Human:** playtest: confirm an enemy attack shows a preview (score range/modifiers) and only queues on Confirm.
- [ ] **Human:** playtest: after End Turn, confirm your own battle(s) appear in the report and the numbers/formula are understandable.
- [ ] **Human:** confirm capital-defence bonus appears only on a faction's starting capital.
- [ ] **AI:** after confirmation, mark M1.5 complete and scope M2 (full 40-50 region map and faction roster).
- [ ] **AI:** no code action is blocked right now.

## Resolved questions

| ID | Answer | Recorded in |
|----|--------|-------------|
| Q-01 | Alternating turns — one faction acts per turn, fixed order per round | `docs/gdd/core-loop.md`, D-008 |
| Q-02 | Capital control wins; losing all regions loses | `docs/gdd/core-loop.md`, D-009 |
| Q-03 | AI proposes the M1 fixture for human approval | `docs/planning/m1-fixture.md` |
| Q-04 | Gold + Manpower | `docs/gdd/economy.md`, D-010 |
| Q-05 | Shipping target deferred to M4 | D-011 |
| Q-06 | Upkeep debt: Gold may go negative; spending blocked while negative | `docs/gdd/economy.md`, D-012 |
| Q-07 | Failed attack: surviving attackers retreat to the origin region | `docs/gdd/combat-resolution.md`, D-013 |

No open questions block work. Vision pillars remain unamended pending explicit confirmation.

## Provisional balance values (AI-chosen, pending human confirmation)

- `DEVELOP_BASE_COST = 6` in `src/sim/rules.ts` — cost is `6 × current development`.
- Combat constants in `src/sim/combat.ts`: variance 15%, attacker losses 60%, defender losses 30%, capital defence ×1.25, plus per-terrain attack/defence modifiers.
- Unit costs, stats, and upkeep are in `src/data/m1-map.ts` and were proposed with the approved fixture.

These are implementation defaults, not settled design. Change them in code, then re-run `npm test` to regenerate golden expectations.

## Recently completed

- 2026-12-08: Initialized `TotalEmpire` as its own git repo; created `.gitignore`, `AGENTS.md`, `README.md`, this file, and the `docs/` scaffold; drafted vision, GDD, tech, and planning specs (including the SDD process notes); recorded D-001 through D-007. No game code written.
- 2026-12-08: Received answers to Q-01 through Q-05. Rewrote the core loop for alternating turns and updated `simulation.md`, `data-model.md`, `ai.md`, `economy.md`, and `military.md`; recorded D-008 through D-011; proposed the M1 fixture in `docs/planning/m1-fixture.md`; marked M0 complete in the roadmap.
- 2026-12-08: Human approved the initial M1 fixture (subject to future change). Received answers to Q-06 and Q-07; updated `economy.md`, `combat-resolution.md`, `data-model.md`, and the simulation API signatures; recorded D-012 and D-013.
- 2026-12-08: Implemented M1: TS/Vite toolchain, `src/data/m1-map.ts`, pure `src/sim/` core (types, seeded RNG, state, validation, combat resolver, alternating-turn resolution, AI stub, save), SVG map view with pan/zoom and selection, orders panel, and app wiring. Added 15 tests covering fixture validity, combat determinism and modifiers, golden turn trace, replay, validation codes, upkeep debt, retreat, save round-trip, AI legality, and a 10-turn reproducible run. `npm run typecheck`, `npm test`, and `npm run build` all pass.
- 2026-12-08: Fixed two UI bugs found in browser use. Region clicks were swallowed because `setPointerCapture` on pointerdown retargeted the following click to the SVG; drag now uses window listeners plus a movement threshold, and drag-generated clicks are suppressed. Move orders previously sent the whole stack; the orders panel now has per-unit-type count inputs ("Move chosen units") alongside "Move all units", with a message when no units are selected. All checks still pass.
- 2026-12-08: Reworked map presentation per `docs/gdd/ux-ui.md`: regions are hand-shaped polygons over a graticule ocean, labels are fitted with SVG `textLength` so they cannot overflow, owner is a colour marker, and a faction legend shows region counts. Added a persistent HUD overlay with Gold, Manpower, per-turn income and upkeep, round/turn, active faction, and status. `npm run typecheck`, `npm test`, and `npm run build` pass.
- 2026-12-08: Added a **Restart game** control with a confirmation prompt. It resets state, selection, pending orders, and the event log to the initial seed; it does not delete an existing localStorage save. Updated `docs/gdd/ux-ui.md`. All checks pass.
- 2026-12-08: Addressed post-playtest feedback. Combat results now carry score/roll/modifier breakdowns and the log renders readable sentences; sea lanes are routed through ocean waypoints with a line legend; the panel shows unit roles/stats and the exact development cost/yield change; orders are validated and their costs deducted as they are queued (via `resolveTurn(..., { preview: true })`); the latest turn's moves and attacks are drawn as arrows. Updated GDD specs, added 2 preview/validation tests (17 total). Typecheck, tests, and build pass.
- 2026-12-08: Agreed and implemented the tempo strategy (D-014 through D-019): recruitment cap of one unit per development level, one unit per turn in recently captured regions, recruits and arrivals inactive until their owner's next turn, one move/attack per source region, and a modal battle report. `RegionState` gained `inactive`, counter, and conquest-round fields; `startFactionTurn` performs the turn-start unlock for both sim and UI. Added 4 new rule tests (21 total). GDD and tech specs updated; typecheck, tests, and build pass.
- 2026-12-08: Pushed the project to the public repo `https://github.com/pi11e/TotalEmpire` on `main`. Added `vite.config.ts` with relative asset base and `.github/workflows/deploy.yml` for Pages. Enabled Pages with `build_type: workflow` via the API (the workflow token could not create the site itself). Deployment succeeded and `https://pi11e.github.io/TotalEmpire/` serves the built app.
- 2026-12-08: Fixed battle-report UX/logic (D-020): attacks now show a pre-commit estimate modal (base/modifiers/dice range) and only queue on confirm; End Turn shows all player-involved battles from the resolution batch; combat events record real attacker/defender IDs and capital defence applies only to the defender's starting capital; report/log text explains the score formula. Added `estimateBattle` and tests (22 total).

## Backlog (explicitly not next)

- Natural Earth / GeoJSON / mapshaper territory-import pipeline.
- Naval logistics beyond sea-lane edges; diplomacy; tactical battle mode; 3D globes and 3D battles.
