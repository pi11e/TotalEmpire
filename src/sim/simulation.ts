import type { FactionId, MapDef, RegionId } from '../data/types.ts'
import type { Command, GameState, TurnEvent, UnitStack } from './types.ts'
import { activeFaction, validateCommand } from './commands.ts'
import { createDiceResolver } from './combat.ts'
import { createRng } from './rng.ts'
import { addStack, copyStack, developCost, fromPartial, stackTotal, subtractStack } from './rules.ts'

interface MoveOrder {
  from: RegionId
  to: RegionId
  units: UnitStack
}

export function isPlayerTurn(map: MapDef, state: GameState): boolean {
  const definition = map.factions.find((faction) => faction.id === activeFaction(state))
  return definition?.isPlayer ?? false
}

export function incomeFor(map: MapDef, state: GameState, factionId: FactionId): { gold: number; manpower: number } {
  let gold = 0
  let manpower = 0
  for (const definition of map.regions) {
    const region = state.regions[definition.id]
    if (region.owner !== factionId) continue
    gold += definition.baseGold * region.development
    manpower += definition.baseManpower * region.development
  }
  return { gold, manpower }
}

function applyTurnStart(
  map: MapDef,
  next: GameState,
  faction: FactionId,
  emit: (kind: string, data: Record<string, number | string>) => void
): void {
  const acting = next.factions[faction]
  for (const definition of map.regions) {
    const region = next.regions[definition.id]
    if (region.owner !== faction) continue
    region.units = addStack(region.units, region.inactive)
    region.inactive = {}
    region.recruitedThisTurn = 0
    region.movedThisTurn = false
    const gold = definition.baseGold * region.development
    const manpower = definition.baseManpower * region.development
    acting.gold += gold
    acting.manpower += manpower
    emit('INCOME', { region: definition.id, gold, manpower })
  }
}

export function startFactionTurn(map: MapDef, state: GameState): GameState {
  const next = structuredClone(state)
  if (next.status === 'playing') applyTurnStart(map, next, activeFaction(next), () => {})
  return next
}

export interface TurnOptions {
  preview?: boolean
}

export function resolveTurn(map: MapDef, state: GameState, commands: Command[], options: TurnOptions = {}): { state: GameState; events: TurnEvent[] } {
  if (state.status !== 'playing') return { state: structuredClone(state), events: [] }

  const preview = options.preview ?? false
  const next = structuredClone(state)
  const events: TurnEvent[] = []
  const faction = activeFaction(next)
  const acting = next.factions[faction]
  const rng = createRng(next.seed)
  const turn = next.turn

  const emit = (kind: string, data: Record<string, number | string>) => {
    events.push({ turn, faction, kind, data })
  }

  if (!preview) applyTurnStart(map, next, faction, emit)

  const moves: MoveOrder[] = []
  for (const command of commands) {
    const error = validateCommand(map, next, command)
    if (error) {
      emit('REJECTED', { code: error, command: command.type })
      continue
    }
    if (command.type === 'RECRUIT') {
      const definition = map.units.find((unit) => unit.id === command.unit)
      if (!definition) continue
      const region = next.regions[command.region]
      acting.gold -= definition.goldCost * command.count
      acting.manpower -= definition.manpowerCost * command.count
      region.inactive = addStack(region.inactive, { [command.unit]: command.count })
      region.recruitedThisTurn += command.count
      emit('RECRUIT', { region: command.region, unit: command.unit, count: command.count })
    } else if (command.type === 'DEVELOP') {
      const region = next.regions[command.region]
      const cost = developCost(region.development)
      acting.gold -= cost
      region.development += 1
      emit('DEVELOP', { region: command.region, cost, development: region.development })
    } else {
      const source = next.regions[command.from]
      const committed = fromPartial(command.units)
      source.units = subtractStack(source.units, committed)
      source.movedThisTurn = true
      moves.push({ from: command.from, to: command.to, units: committed })
    }
  }

  const resolver = createDiceResolver(map.units)
  for (const move of moves) {
    const definition = map.regions.find((region) => region.id === move.to)
    if (!definition) continue
    const destination = next.regions[move.to]
    if (destination.owner === null || destination.owner === faction) {
      if (destination.owner !== faction) {
        destination.inactive = {}
        destination.recruitedThisTurn = 0
        destination.movedThisTurn = false
        destination.conqueredRound = next.round
      }
      destination.owner = faction
      destination.inactive = addStack(destination.inactive, move.units)
      emit('MOVE', { from: move.from, to: move.to, units: stackTotal(move.units) })
      continue
    }

    const defenderOwner = destination.owner
    const defenderCapital = map.factions.find((candidate) => candidate.id === defenderOwner)?.startingRegions[0] === move.to
    const result = resolver.resolve({
      seed: next.seed,
      attacker: move.units,
      defender: copyStack(destination.units),
      defenderIsCapital: defenderCapital,
      terrain: definition.terrain
    }, rng)
    const attackerSurvivors = subtractStack(move.units, result.attackerLosses)
    const defenderSurvivors = subtractStack(destination.units, result.defenderLosses)
    if (result.winner === 'attacker') {
      destination.units = {}
      destination.inactive = attackerSurvivors
      destination.recruitedThisTurn = 0
      destination.movedThisTurn = false
      destination.conqueredRound = next.round
      destination.owner = faction
      emit('COMBAT', {
        region: move.to,
        from: move.from,
        attacker: faction,
        defender: defenderOwner ?? 'none',
        winner: 'attacker',
        captured: 1,
        attackerLosses: stackTotal(result.attackerLosses),
        defenderLosses: stackTotal(result.defenderLosses),
        attackerScore: result.attackerScore,
        defenderScore: result.defenderScore,
        attackerRoll: result.attackerRoll,
        defenderRoll: result.defenderRoll,
        terrain: result.terrain,
        capital: result.defenderIsCapital ? 1 : 0
      })
    } else {
      destination.units = defenderSurvivors
      const origin = next.regions[move.from]
      const retreated = origin && origin.owner === faction ? stackTotal(attackerSurvivors) : 0
      if (retreated > 0) origin.inactive = addStack(origin.inactive, attackerSurvivors)
      emit('COMBAT', {
        region: move.to,
        from: move.from,
        attacker: faction,
        defender: defenderOwner ?? 'none',
        winner: 'defender',
        captured: 0,
        attackerLosses: stackTotal(result.attackerLosses),
        defenderLosses: stackTotal(result.defenderLosses),
        retreatTo: move.from,
        retreated,
        attackerScore: result.attackerScore,
        defenderScore: result.defenderScore,
        attackerRoll: result.attackerRoll,
        defenderRoll: result.defenderRoll,
        terrain: result.terrain,
        capital: result.defenderIsCapital ? 1 : 0
      })
    }
  }

  if (!preview) {
    let upkeep = 0
    for (const definition of map.regions) {
      const region = next.regions[definition.id]
      if (region.owner !== faction) continue
      for (const id of Object.keys(region.units).sort()) {
        const unit = map.units.find((candidate) => candidate.id === id)
        if (unit) upkeep += unit.upkeep * region.units[id]
      }
    }
    acting.gold -= upkeep
    emit('UPKEEP', { amount: upkeep, gold: acting.gold, debt: acting.gold < 0 ? -acting.gold : 0 })

    const player = map.factions.find((candidate) => candidate.isPlayer)
    const owners = new Set<string>()
    const isLiving = (id: string) => map.regions.some((region) => next.regions[region.id].owner === id)
    for (const definition of map.regions) {
      const owner = next.regions[definition.id].owner
      if (owner) owners.add(owner)
    }
    if (owners.size === 1) {
      const winner = [...owners][0]
      next.status = player && winner === player.id ? 'won' : 'lost'
      emit('VICTORY', { winner })
    } else if (!next.turnOrder.some(isLiving)) {
      next.status = 'lost'
      emit('VICTORY', { winner: 'none' })
    } else if (player && !isLiving(player.id)) {
      next.status = 'lost'
      emit('VICTORY', { winner: 'none' })
    }

    if (next.status === 'playing') {
      next.turn += 1
      let index = next.activeFactionIndex + 1
      let round = next.round
      while (index < next.turnOrder.length && !isLiving(next.turnOrder[index])) index++
      if (index >= next.turnOrder.length) {
        index = 0
        round += 1
        while (index < next.turnOrder.length && !isLiving(next.turnOrder[index])) index++
      }
      next.activeFactionIndex = index
      next.round = round
    }
  }

  next.seed = rng.state()
  return { state: next, events }
}
