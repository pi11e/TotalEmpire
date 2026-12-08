# Economy

## Resources (v1)

| Resource | Earned from | Spent on |
|----------|-------------|----------|
| Gold | Owned regions, modified by development | Recruitment, unit upkeep, development |
| Manpower | Owned regions, modified by development | Recruitment |

Confirmed as Gold + Manpower (Q-04 in `NEXT-STEPS.md`, D-010 in `docs/planning/decisions.md`).

## Rules

- At phase 1 of a faction's turn, each region it owns yields its base Gold and Manpower, multiplied by its development level. Other factions receive no income on that turn.
- **Develop** order spends Gold to raise a region's development level, multiplying that region's yield by the new level. Cost is `DEVELOP_BASE_COST × current level`, a pure function of the current level so tests can assert it. The UI must show the cost and the exact yield change before commitment.
- **Recruit** order spends Gold and Manpower to add units to a region's inactive pool. Per turn, a region may recruit at most **one unit per development level** (D-014). A **recently captured** region is capped at **one unit per turn regardless of development** until it has been held for a full turn (D-015); the UI must label it "recently captured — recruitment capped". Recruits become ready at the start of the owning faction's next turn (D-016). If the region changes owner before then, the unready units and the investment are lost.
- Costs and availability by unit type are data in `src/data/m1-map.ts` (see `military.md`).
- **Upkeep:** each unit consumes Gold per turn. Gold may go negative (Q-06, D-012): upkeep is always deducted in full. While gold is negative, `RECRUIT` and `DEVELOP` orders are rejected.
- No trade, markets, or diplomacy-driven economics in v1.

## Constraints

- Balance numbers live only in map/unit definitions under `src/data/`. This file describes relationships, not values.
- All arithmetic is integer-based so replay and save comparisons stay exact.
- Economic gain and military growth must both come from owning and developing regions — there is no separate "income" path that bypasses the map.
