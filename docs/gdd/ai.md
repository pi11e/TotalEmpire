# AI (stub)

**Scope in v1:** a deterministic heuristic controller that uses the same `Command` interface as the human player. No cheat resources, no hidden information, no separate rules path.

## Working assumption

When an AI faction's turn comes up in `turnOrder`, it evaluates its owned regions, recruits when affordable, and attacks the weakest adjacent hostile region when local strength passes a threshold. Thresholds are data and are `[TBD]`.

AI factions take their own turns through the exact same pipeline as the player — Income → Orders → Resolve → Upkeep → Victory check → Advance. There is no separate AI resolve phase.

## Why this matters

If the AI uses a separate code path, determinism and replay break and faction parity becomes fiction. Any AI behaviour must be expressible as commands a human could also issue on their own turn.

## Expansion gate

Do not implement AI behaviour beyond this stub without first expanding this spec and recording the choice in `docs/planning/decisions.md`.
