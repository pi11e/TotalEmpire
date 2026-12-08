# Vision

## Pitch

A single-player, turn-based grand strategy game set in an alternate 19th century — Age of Sail, muskets, and cannons. The player guides one faction across a global map of regions, building economic and military power until it can dominate its rivals. Any faction, including minor ones, is a legitimate way to play.

## Player fantasy

- **Alt-history agency.** Rewriting the map as a small naval power or a landlocked minor state is the point, not an edge case.
- **Legible strategy.** The campaign reads as a system of regions, resources, and armies. Decisions are understandable without watching a battle play out.
- **Accumulation.** Grow treasury, manpower, and territory turn by turn; watch the balance of power shift.

## Pillars

1. **Mechanics over spectacle.** The metagame is the product. Battles resolve through a defined rules interface; no 3D assets or real-time tactics in v1.
2. **Every faction is viable.** Minor factions have complete rules and goals, not cosmetic roles.
3. **Deterministic and inspectable.** Seeded, replayable simulation with serializable state and an event log. An outcome can always be explained.
4. **Global but legible.** A world map of roughly 40-50 game-shaped regions, not raw historical borders. Adjacency and sea lanes are authored data.
5. **Alt-history, not history sim.** 19th-century flavor (naval power, gunpowder, colonial rivalry) without claiming historical accuracy.

## Non-goals (v1)

- 3D globes, 3D battles, or a heavy art/asset pipeline.
- Real-time or tactical battle mode. Combat is auto-resolved through a pluggable interface.
- Historically accurate borders or detailed coastlines.
- Multiplayer, networking, or live service.
- Deep diplomacy and naval logistics beyond simple sea-lane movement (stubbed, not implemented).

## References and what we take from them

- **Total War: Empire** — turn-based campaign map, faction identity, economy and diplomacy as the strategic layer. We take the metagame shape, not the setting's historicity or its battle scenes.
- **RISK** — regions as the atomic unit, movement along adjacency, conquest by military action. We take the legible board-game core, not cards or dice as the whole game.

See `docs/research/sources.md` for notes and fact/assumption labels.
