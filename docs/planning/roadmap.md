# Roadmap

Phases are ordered; each ends in something verifiable. `Design/human` items are inputs required from the human, not decisions for the agent to make. Only this file holds phase status.

## M0 — Documentation scaffold and specs (complete)

- **Done when:** vision, GDD, tech, and planning docs exist; open questions are recorded in `NEXT-STEPS.md`; decisions are logged.
- **Design/human:** review pillars and answer Q-01 through Q-05 in `NEXT-STEPS.md`. Questions answered; pillars not explicitly amended.
- **AI/coding:** scaffold docs, maintain ownership and anti-drift rules.

## M1 — Playable vertical slice (implemented; browser verification pending)

- **Design/human:** fixture approved (2026-12-08, subject to future change); optional confirmation of provisional balance values listed in `NEXT-STEPS.md`.
- **AI/coding:** TS/Vite toolchain; `src/data/m1-map.ts`; `src/sim/` with alternating-turn income, validation, resolution, upkeep, victory, turn advancement, and save/load; seeded `CombatResolver`; thin SVG map view with pan/zoom, hover, selection, faction colors, and an orders panel.
- **Done when:** golden tests pass, save/load round-trips mid-round, and a game can be played for several rounds in the browser. Automated checks pass; the human browser check is the remaining gate.

## M1.5 — Tempo rules and battle reporting (current; implemented, playtest pending)

- **Design/human:** all rules agreed (D-014 through D-019).
- **AI/coding:** inactive unit pool and per-region counters in `RegionState`; turn-start unlock; development-based and post-conquest recruitment caps; one move per source region; arrival rest; UI indicators for caps and arriving troops; modal battle report.
- **Done when:** tests cover every new cap and readiness rule, golden traces are updated, and the human confirms a playtest feels deliberate rather than degenerate.

## M2 — Full global content

- **Design/human:** final region set (~40-50), faction roster, balance targets.
- **AI/coding:** expand the fixture; tighten economy and military values; optional Natural Earth import pipeline.
- **Done when:** the full map loads and a campaign meets the human-defined balance targets.

## M3 — AI and diplomacy

- **Design/human:** AI behaviour goals, diplomacy scope.
- **AI/coding:** implement `docs/gdd/ai.md` and `docs/gdd/diplomacy.md` through the same command interface.
- **Done when:** AI factions play legal turns deterministically with no cheat paths.

## M4 — Shipping

- **Design/human:** Steam vs mobile priority, store/OS requirements, input model.
- **AI/coding:** packaging shell (Tauri/Electron/Capacitor or an engine front-end), save portability, release checks.
- **Done when:** a build is installable on the chosen target(s) with rules unchanged.

## Status rules

Update this file in the same iteration as any milestone change. Never restate status in GDD or tech docs.
