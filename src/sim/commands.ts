import type { FactionId, MapDef } from '../data/types.ts'
import type { Command, GameState, ValidationResult } from './types.ts'
import { developCost, recruitCap } from './rules.ts'

export function activeFaction(state: GameState): FactionId {
  return state.turnOrder[state.activeFactionIndex]
}

export function validateCommand(map: MapDef, state: GameState, command: Command): string | null {
  if (state.status !== 'playing') return 'GAME_OVER'

  const acting = activeFaction(state)
  if (command.faction !== acting) return 'NOT_ACTIVE_FACTION'

  const factionState = state.factions[command.faction]
  if (!factionState) return 'UNKNOWN_FACTION'

  if (command.type === 'MOVE') {
    const source = state.regions[command.from]
    const destination = state.regions[command.to]
    if (!source || !destination) return 'UNKNOWN_REGION'
    if (source.owner !== command.faction) return 'NOT_OWNER'
    if (source.movedThisTurn) return 'MOVED_ALREADY'
    const definition = map.regions.find((region) => region.id === source.id)
    if (!definition) return 'UNKNOWN_REGION'
    if (!definition.neighbors.includes(command.to) && !definition.seaNeighbors.includes(command.to)) {
      return 'NOT_ADJACENT'
    }
    const ids = Object.keys(command.units)
    if (ids.length === 0) return 'EMPTY_MOVE'
    for (const id of ids) {
      const count = command.units[id] ?? 0
      if (!Number.isInteger(count) || count <= 0) return 'INVALID_COUNT'
      if (!map.units.some((unit) => unit.id === id)) return 'UNKNOWN_UNIT'
      if ((source.units[id] ?? 0) < count) return 'INSUFFICIENT_UNITS'
    }
    return null
  }

  const region = state.regions[command.region]
  if (!region) return 'UNKNOWN_REGION'
  if (region.owner !== command.faction) return 'NOT_OWNER'

  if (command.type === 'DEVELOP') {
    if (factionState.gold < 0) return 'NEGATIVE_GOLD_SPENDING'
    if (factionState.gold < developCost(region.development)) return 'INSUFFICIENT_GOLD'
    return null
  }

  const unitDefinition = map.units.find((unit) => unit.id === command.unit)
  if (!unitDefinition) return 'UNKNOWN_UNIT'
  if (!Number.isInteger(command.count) || command.count <= 0) return 'INVALID_COUNT'
  if (region.recruitedThisTurn + command.count > recruitCap(region, state.round)) return 'RECRUIT_CAP'
  if (factionState.gold < 0) return 'NEGATIVE_GOLD_SPENDING'
  if (factionState.gold < unitDefinition.goldCost * command.count) return 'INSUFFICIENT_GOLD'
  if (factionState.manpower < unitDefinition.manpowerCost * command.count) return 'INSUFFICIENT_MANPOWER'
  return null
}

export function validateCommands(map: MapDef, state: GameState, commands: Command[]): ValidationResult {
  const errors: string[] = []
  for (let index = 0; index < commands.length; index++) {
    const error = validateCommand(map, state, commands[index])
    if (error) errors.push(`${index}:${error}`)
  }
  return { valid: errors.length === 0, errors }
}
