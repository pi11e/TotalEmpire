# Decisions

Append-only. A decision is never edited away; if superseded, add a new row referencing the old one. Rationale lives here, not scattered across specs. When this log and a spec disagree, this log wins on *why*; the owning spec wins on *what is currently true*.

| ID | Date | Decision | Alternatives | Why |
|----|------|----------|--------------|-----|
| D-001 | 2026-12-08 | `TotalEmpire` is its own git repository | A folder in the `codeprojects` workspace repo | Keeps specs, history, and future CI isolated from unrelated projects. |
| D-002 | 2026-12-08 | TypeScript + Vite for M1, with rules in a pure `src/sim/` core | Godot, Unreal, plain C# first | Fastest deterministic, headlessly testable loop; rules stay portable to Steam/mobile via a later shell. |
| D-003 | 2026-12-08 | v1 scope: RISK-like regions, auto-resolved combat, economy and recruitment; no 3D, no tactical battles | Full TW-style battle mode first | The user's goal is the metagame and mechanics before realization. |
| D-004 | 2026-12-08 | Map is a game-shaped region graph of ~40-50 regions, hand-authored first; Natural Earth/GeoJSON is an optional later import | Start from real Admin-0 borders | Real countries make poor, historically mismatched game territories. |
| D-005 | 2026-12-08 | Deterministic, seeded, immutable simulation; combat behind a versioned `CombatResolver` interface | Inline rules, real-time resolution | Required for replay, tests, AI parity, and swapping in a tactical layer later. |
| D-006 | 2026-12-08 | Global map; minor factions are first-class | Europe-only / major powers only | The alt-history appeal depends on minor powers being viable. |
| D-007 | 2026-12-08 | `NEXT-STEPS.md` is a first-class artifact updated in every iteration | Informal chat-based task tracking | Switching between projects requires durable, visible next actions. |
| D-008 | 2026-12-08 | Alternating turns: one faction acts per turn, all living factions cycle in fixed order per round | Simultaneous orders resolved together (the earlier working assumption) | Human choice (Q-01). Familiar Total War shape; requires tracking the active faction and turn order as state. |
| D-009 | 2026-12-08 | Victory = control of every capital; defeat = loss of all regions | Score or turn-limit wins | Human choice (Q-02). Legible and testable; no score system needed in v1. |
| D-010 | 2026-12-08 | v1 resources are Gold and Manpower | Single gold pool; three or more resources | Human choice (Q-04). Preserves the economic-versus-military split without a large economy surface. |
| D-011 | 2026-12-08 | Shipping target deferred to M4; keep the sim platform-neutral | Steam first, mobile first, both from the start | Human choice (Q-05). Nothing about the rules or M1 UI is blocked by it. |
| D-012 | 2026-12-08 | Upkeep is always deducted; Gold may go negative, and spending is blocked while negative | Clamp to zero, attrit units | Human choice (Q-06). Debt is visible in state and recoverable through income. |
| D-013 | 2026-12-08 | Surviving attackers retreat to the move's origin on a failed attack; they are lost if the origin is no longer friendly | Attacker annihilation | Human choice (Q-07). Preserves armies that did not die and keeps the single-stack-per-region model. |
| D-014 | 2026-12-08 | Recruitment capped at one unit per development level per region per turn | Unlimited recruitment; fixed one unit per region | Playtest fix: unlimited gold-to-army conversion enabled a turtle-then-blitz strategy. |
| D-015 | 2026-12-08 | Recently captured regions may recruit but only one unit per turn until held for a full turn | Lock recruitment entirely; normal development cap | Human choice. Keeps conquest rewarding without instant snowballing; UI labels the cap. |
| D-016 | 2026-12-08 | Recruits enter an inactive pool and become ready at the owning faction's next turn start; investment is lost if the region changes owner first | Immediate readiness | Human choice. Makes frontline recruitment a deliberate risk. |
| D-017 | 2026-12-08 | Units that arrive by movement rest one full turn before being usable as a move source | Immediate reuse | Human choice. Stops chaining attacks through freshly captured land. |
| D-018 | 2026-12-08 | One offensive move or attack per source region per turn; combat ends that region's turn | Unlimited moves; movement points; stack cap | Human choice. Simplest effective brake on chain-blitzing. |
| D-019 | 2026-12-08 | Battle results open in a modal report with scores, modifiers, dice rolls, losses, and resulting owner | Log-only; animated 2D clash | Human choice. Makes combat legible without adding animation work in this slice. |
| D-020 | 2026-12-08 | Attack preview required before committing; battle report must explain score components and show all player-involved battles from the End Turn batch; capital defence applies only to defender starting capital | Log-only post-hoc numbers; keep auto-queue attacks | Player feedback: battle numbers were opaque and own-battle reports could be missed when AI turns followed. |
| D-021 | 2026-12-08 | Combat losses are outcome-based (score-ratio), not fixed pre-committed attacker losses; undefended captures cause no attacker loss | Keep 60% fixed attacker loss; separate auto-occupy rule | Player feedback: fixed attacker loss felt arbitrary and destroyed small stacks even on undefended wins. |
