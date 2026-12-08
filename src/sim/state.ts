import type { FactionId, MapDef, RegionId } from '../data/types.ts'
import type { FactionState, GameState, RegionState } from './types.ts'

export function createInitialState(map: MapDef, seed: number): GameState {
  const regions: Record<RegionId, RegionState> = {}
  for (const definition of map.regions) {
    regions[definition.id] = {
      id: definition.id,
      owner: null,
      units: {},
      inactive: {},
      development: 1,
      recruitedThisTurn: 0,
      movedThisTurn: false,
      conqueredRound: 0
    }
  }

  for (const faction of map.factions) {
    for (const regionId of faction.startingRegions) {
      const region = regions[regionId]
      if (!region) throw new Error(`UNKNOWN_REGION:${regionId}`)
      region.owner = faction.id
      region.units = { infantry: 2 }
    }
  }

  const factions: Record<FactionId, FactionState> = {}
  for (const definition of map.factions) {
    factions[definition.id] = {
      id: definition.id,
      gold: definition.startingGold,
      manpower: definition.startingManpower
    }
  }

  return {
    version: 1,
    seed: seed >>> 0,
    turn: 1,
    round: 1,
    turnOrder: map.factions.map((faction) => faction.id),
    activeFactionIndex: 0,
    regions,
    factions,
    status: 'playing'
  }
}
