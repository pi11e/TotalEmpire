# UX / UI

## View responsibilities

The web view renders state and collects input. It never owns rules and never mutates state directly.

- Map with pan and zoom; regions drawn as game-shaped polygons filled with faction colours over an ocean field with a light graticule.
- Hover highlights a region; click selects it.
- Region labels must never overflow their shapes. Fit long names to the available width (for example SVG `textLength` with `lengthAdjust`) and show the owner as a short colour-coded marker rather than a full faction name.
- A faction legend on the map shows each faction's colour and how many regions it owns.
- A persistent HUD overlay shows Gold, Manpower, per-turn income and upkeep, round/turn, active faction, and campaign status. Resource values must be readable at a glance without opening a panel.
- Selection panel shows region name, owner, neighbours, stationed units, yield, and the exact effect and cost of the next development level.
- A unit reference shows each unit type's role and stats so recruitment choices are understandable.
- The panel shows the per-region recruitment cap and how much of it is used, the number of units arriving next turn, and a "recently captured — recruitment capped" label where it applies.
- Before committing an attack into an enemy-owned region, the UI shows a battle estimate modal: attacker/defender base strength, terrain/capital modifiers, final score range (min/max from dice variance), and expected outcome note. The player must confirm to queue the attack; Cancel leaves no queued order.
- After the player's turn resolves, a modal battle report shows every battle that involved the player's faction during that End Turn resolution (including player attacks and attacks against the player in later AI turns of the same resolution step). It shows attacker/defender names, base strength, modifiers, dice roll, final scores, losses, and resulting owner.
- Sea lanes are drawn as curved ocean routes through waypoints, not straight chords between region centres; a legend distinguishes land borders from sea lanes.
- The last turn's moves and attacks are drawn as arrows on the map so territory changes are traceable.
- Turn controls: submitted orders, end turn, save, load, and restart campaign (with confirmation, since unsaved progress is lost). Restart does not delete an existing save.
- Turn pacing: a "Pause after each AI turn" option (default off). When off, End Turn resolves the player's turn and then all AI turns until the next player turn. When on, AI turns resolve one at a time; after each AI turn the UI updates (map/log/report) and waits for "Continue" before resolving the next turn (AI or player).
- Costs are deducted from displayed resources as orders are queued, and unaffordable orders are refused immediately.
- Event log uses readable sentences and includes combat scores, modifiers, and dice rolls so outcomes are explainable.

## Constraints

- Every displayed value comes from simulation state or an event record.
- No 3D, no WebGL scene graph, no asset pipeline in v1.
- Rendering technology (SVG/D3-geo or Canvas) is a view detail and may change. `src/sim/` must not import it.
- Keep the view thin: the same simulation can later be wrapped for Steam/mobile (Tauri/Electron/Capacitor) or reimplemented against the GDD by an engine front-end without changing the rules.
