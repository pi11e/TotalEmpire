# TotalEmpire — agent instructions

Single-player, turn-based grand strategy set in an alternate 19th century. Spec-driven development: specs are the source of truth; code is derived from them.

## Read first (order matters)

1. `NEXT-STEPS.md` — current milestone, next actions, blockers. Update it every iteration (see below).
2. `docs/vision.md` — pillars and non-goals.
3. `docs/planning/roadmap.md` — phase status and acceptance checks.
4. `docs/planning/decisions.md` — decisions already made; do not re-litigate them.
5. The relevant `docs/gdd/*.md` (what/why) and `docs/tech/*.md` (how) for the area you touch.
6. `docs/planning/process.md` — why the iteration loop is shaped this way (read once).

`docs/research/sources.md` holds reference notes with fact/assumption labels. `README.md` is the human-facing overview.

## Doc ownership (no duplicated truth)

- `docs/vision.md` — pillars and non-goals only.
- `docs/gdd/*` — game rules and relationships, one file per system.
- `docs/tech/*` — architecture, schemas, turn order, tests.
- `docs/planning/roadmap.md` — status and phase order.
- `docs/planning/decisions.md` — rationale; append-only, never remove a superseded decision.
- `NEXT-STEPS.md` — what to do next, including backlog and open human questions.

If a rule or number must change, change its owning doc; other docs link to it. Never copy a value into a second file.

## Non-negotiables

- Spec before code for non-trivial changes. If the spec is missing or ambiguous, write or extend it and flag the open question before implementing.
- `src/sim/` is pure and deterministic: no DOM, no engine APIs, no `Math.random()` or `Date.now()`. All randomness comes from an injected seeded RNG. Same state + commands + seed must yield the same result.
- Game state is plain serializable data. The UI reads it and sends commands; it never mutates state or owns rules.
- Combat goes through the versioned `CombatResolver` interface so a future tactical layer can replace the v1 dice resolver without changing callers.
- The map is a game-shaped region graph (~40-50 regions), not raw country borders. Natural Earth/GeoJSON import is an optional later pipeline, never an M1 dependency.
- v1 is mechanics-first: no 3D, no real-time battles, no asset pipeline.

## Iteration loop (every change, including docs-only work)

1. Read `NEXT-STEPS.md` and pick the top actionable item.
2. Update or add the spec that governs the change.
3. Implement the smallest verifiable slice.
4. Verify: `npm run typecheck && npm test && npm run build` once the M1 toolchain exists; until then, re-read the owning spec.
5. Update `NEXT-STEPS.md` (done/next/blockers), `docs/planning/roadmap.md` (status), and append to `docs/planning/decisions.md` if a decision was made.

Skipping step 5 is the most common failure mode here. `NEXT-STEPS.md` is a first-class artifact, not a nicety.

## Conventions

- Relative imports include the `.ts` extension (`./state.ts`): required by Node's native TS loader, which does no extension resolution. Extensionless imports pass under Vite but fail `node --test`.
- Mark unresolved design choices `[TBD]` and unverified assumptions `[ASSUMPTION]` in specs; never quietly invent a number.
- Treat "Design/human" roadmap items as inputs to request, not decisions to make unilaterally.
