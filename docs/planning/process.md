# Spec-driven development process

This is the working method for TotalEmpire. `AGENTS.md` states the operating rules; this file explains why they are shaped this way.

## The loop

1. **Constitution** — stable principles live in `AGENTS.md` (non-negotiables) and `docs/vision.md` (pillars). They apply to every change.
2. **Specify** — write *what* and *why* in `docs/gdd/` or `docs/tech/`, with acceptance criteria and `[TBD]` / `[ASSUMPTION]` markers.
3. **Clarify** — resolve ambiguity before coding. Open questions go to `NEXT-STEPS.md`; human-owned items stay human-owned.
4. **Plan** — turn intent into contracts and module boundaries (`docs/tech/`), then into ordered slices in `docs/planning/roadmap.md`.
5. **Tasks** — pick the top item in `NEXT-STEPS.md`. Keep the slice small and verifiable.
6. **Implement** — smallest verifiable slice, with tests written alongside the rule.
7. **Verify / converge** — run the checks and compare the result to the spec. Record gaps rather than papering over them.
8. **Record** — update `NEXT-STEPS.md`, the roadmap, and the decision log.

## Why this shape

- **Specs as the source of truth:** an agent works from durable, reviewable intent instead of chat context.
- **Scale the spec to the change:** deep specs for systems, light notes for trivial fixes. A full spec for a one-line change only adds review cost.
- **Approval gates:** human review at milestones and whenever a wrong direction would be expensive to unwind. Clear direction can proceed without a gate.
- **Acceptance criteria as tests:** a rule is not finished until it can be verified. Deterministic rules become golden tests.
- **Convergence, not vibes:** re-read the spec after implementation and close the gaps it names.
- **Living docs:** an unmaintained spec becomes misleading. That is why step 8 is mandatory even for doc-only work.

## Deliberately omitted for now

No slash-command automation or CLI tooling (for example Spec Kit) in M0. The Markdown structure above is tool-independent; automation can be layered on later without moving the docs.
