import type { FactionId, MapDef, RegionDef } from '../data/types.ts'
import type { Command, GameState } from './types.ts'
import { copyStack, stackTotal } from './rules.ts'

function defenseStrength(map: MapDef, state: GameState, regionId: string): number {
  const region = state.regions[regionId]
  let total = 0
  for (const id of Object.keys(region.units).sort()) {
    const definition = map.units.find((unit) => unit.id === id)
    if (definition) total += region.units[id] * definition.defense
  }
  return total
}

export function chooseAiCommands(map: MapDef, state: GameState, factionId: FactionId): Command[] {
  const commands: Command[] = []
  if (state.status !== 'playing') return commands

  const faction = state.factions[factionId]
  if (!faction || faction.gold < 0) return commands

  const owned = map.regions.filter((definition) => state.regions[definition.id].owner === factionId)
  if (owned.length === 0) return commands

  const cheapest = map.units.slice().sort((left, right) => left.goldCost - right.goldCost)[0]
  if (cheapest && faction.gold >= cheapest.goldCost && faction.manpower >= cheapest.manpowerCost) {
    const richest = owned.slice().sort((left, right) => right.baseGold - left.baseGold)[0]
    commands.push({ type: 'RECRUIT', faction: factionId, region: richest.id, unit: cheapest.id, count: 1 })
  }

  const sources = owned.slice().sort((left, right) => right.baseGold - left.baseGold)
  for (const source of sources) {
    const available = copyStack(state.regions[source.id].units)
    if (stackTotal(available) === 0) continue
    const targets = [...source.neighbors, ...source.seaNeighbors]
      .map((id) => map.regions.find((definition) => definition.id === id))
      .filter((definition): definition is RegionDef => !!definition && state.regions[definition.id].owner !== factionId)
      .sort((left, right) => {
        const difference = defenseStrength(map, state, left.id) - defenseStrength(map, state, right.id)
        return difference !== 0 ? difference : left.id.localeCompare(right.id)
      })
    if (targets.length === 0) continue
    const target = targets[0]
    if (stackTotal(available) > defenseStrength(map, state, target.id)) {
      commands.push({ type: 'MOVE', faction: factionId, from: source.id, to: target.id, units: available })
      break
    }
  }

  return commands
}
