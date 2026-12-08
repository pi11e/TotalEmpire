# M1 map fixture (proposed)

**Status:** proposal for human approval. On approval this becomes `src/data/m1-map.ts` verbatim; that file is then authoritative for these numbers. This document is a content proposal, not a rule spec — see `docs/gdd/world-map.md`.

## Scope

A coarse **global** board of **12 regions**, chosen to exercise land adjacency, sea lanes, unowned territory, and minor-faction starts. It expands to ~40-50 regions in M2.

## Regions

| id | name | land neighbours | sea neighbours | terrain | base gold | base manpower |
|----|------|-----------------|----------------|---------|-----------|---------------|
| `north_america` | North America | `south_america` | `western_europe`, `east_asia` | plains | 4 | 3 |
| `south_america` | South America | `north_america` | `western_europe`, `north_africa` | forest | 3 | 3 |
| `western_europe` | Western Europe | `eastern_europe` | `north_america`, `south_america`, `north_africa` | coast | 6 | 3 |
| `eastern_europe` | Eastern Europe | `western_europe`, `russia`, `middle_east` | — | plains | 4 | 4 |
| `north_africa` | North Africa | `sub_saharan_africa`, `middle_east` | `western_europe`, `south_america` | desert | 2 | 2 |
| `sub_saharan_africa` | Sub-Saharan Africa | `north_africa` | `middle_east`, `india` | forest | 3 | 3 |
| `middle_east` | Middle East | `eastern_europe`, `north_africa`, `india` | `sub_saharan_africa` | desert | 3 | 2 |
| `india` | India | `middle_east`, `southeast_asia`, `east_asia` | `sub_saharan_africa`, `oceania` | plains | 5 | 5 |
| `southeast_asia` | Southeast Asia | `india`, `east_asia` | `oceania` | coast | 4 | 4 |
| `east_asia` | East Asia | `india`, `southeast_asia`, `russia` | `north_america`, `oceania` | plains | 5 | 5 |
| `russia` | Russia | `eastern_europe`, `east_asia` | — | mountain | 3 | 4 |
| `oceania` | Oceania | — | `india`, `southeast_asia`, `east_asia` | coast | 3 | 2 |

Every region has a capital property (one per region) by construction. Auxiliary locations remain out of scope.

## Factions

All five are minor powers; the player starts as one of them. Each starting region has a starting garrison of 2 infantry.

| id | name | player | colour | starting regions | gold | manpower |
|----|------|--------|--------|------------------|------|----------|
| `hanseatic` | Hanseatic League | yes | `#2b6cb0` | `western_europe` | 10 | 6 |
| `new_granada` | Republic of New Granada | no | `#2f855a` | `south_america` | 8 | 6 |
| `zanzibar` | Sultanate of Zanzibar | no | `#b7791f` | `sub_saharan_africa` | 8 | 5 |
| `siam` | Kingdom of Siam | no | `#c05621` | `southeast_asia` | 9 | 5 |
| `bohemia` | Kingdom of Bohemia | no | `#6b46c1` | `eastern_europe` | 9 | 6 |

Seven regions start unowned: `north_america`, `north_africa`, `middle_east`, `india`, `east_asia`, `russia`, `oceania`. Multi-region ownership is supported by the schema and arises through conquest; M1 tests will cover it with a scripted two-region state.

Faction definition order is also the **turn order** (see `docs/gdd/core-loop.md`): `hanseatic → new_granada → zanzibar → siam → bohemia`.

## Units

| id | name | attack | defense | gold cost | manpower cost | upkeep |
|----|------|--------|---------|-----------|---------------|--------|
| `infantry` | Infantry | 3 | 3 | 3 | 4 | 1 |
| `cavalry` | Cavalry | 4 | 2 | 5 | 4 | 2 |
| `artillery` | Artillery | 5 | 1 | 8 | 3 | 2 |

Balance numbers are deliberately provisional; adjust them in the fixture, not in GDD prose.

## Acceptance checks

- 12 regions, 5 factions, every faction starts with exactly one region.
- All land and sea neighbour lists are symmetric.
- The combined graph is connected.
- Turn order is stable and matches faction definition order.
