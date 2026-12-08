export type RegionId = string
export type FactionId = string
export type UnitTypeId = string

export type TerrainTag = 'plains' | 'forest' | 'mountain' | 'coast' | 'desert'

export interface RegionDef {
  id: RegionId
  name: string
  neighbors: RegionId[]
  seaNeighbors: RegionId[]
  terrain: TerrainTag
  baseGold: number
  baseManpower: number
}

export interface FactionDef {
  id: FactionId
  name: string
  color: string
  isPlayer: boolean
  startingRegions: RegionId[]
  startingGold: number
  startingManpower: number
}

export interface UnitDef {
  id: UnitTypeId
  name: string
  attack: number
  defense: number
  goldCost: number
  manpowerCost: number
  upkeep: number
}

export interface MapDef {
  id: string
  regions: RegionDef[]
  factions: FactionDef[]
  units: UnitDef[]
}
