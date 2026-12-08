# Military

## Units and armies

- An **army** is a stack of units stationed in a region. Each faction has at most one stack per region; a contested region may temporarily hold stacks from multiple factions until resolution.
- v1 roster: **Infantry** (muskets), **Cavalry**, **Artillery** (cannons). Roles: infantry holds (high defence, cheap), cavalry exploits (mobile attack strength), artillery supports (highest attack, weak defence, costly). Exact stats are data in `src/data/m1-map.ts`. The UI must expose these roles and stats before a player commits a recruitment order.
- Unit stats are data, not code: attack, defense, recruitment cost, and upkeep.

## Movement

- Armies move along one adjacency edge per **Move** order (land or sea; see `world-map.md`).
- Each source region may issue **one** Move or attack per turn; resolving combat ends that region's turn (D-018).
- Only ready units can move. Units that arrived in a region by movement rest for one full turn and cannot be moved out until the owning faction's following turn (D-017). Recruits follow the same next-turn readiness rule.
- Moving into an unowned region occupies it; moving into a hostile region triggers the combat resolver; moving into a friendly region merges stacks. Arriving units enter the destination's inactive pool; on capture, any inactive pool already there is lost.
- Supply, attrition, and hard stack limits are `[TBD]`. Do not implement them implicitly — an unspecced rule is not a rule.

## Orders

| Order | Effect |
|-------|--------|
| `RECRUIT` | Add units to a region you own; costs Gold and Manpower. |
| `MOVE` | Move a subset of a stack along one adjacency edge; attack if the destination is hostile. |
| `DEVELOP` | Raise a region's development level (see `economy.md`). |

Orders are validated before resolution. Commands from a faction other than the active one are invalid. Invalid orders are rejected with a stable error code and recorded in the event log; they are never silently dropped. Combat and occupation happen during the acting faction's own turn; the defender does not get an automatic reply within that turn.

## Constraints

- The military layer never implements combat math itself. It calls the versioned `CombatResolver` interface (`combat-resolution.md`).
- All outcomes are integers and seeded. There is no real-time or timing-dependent behaviour.
