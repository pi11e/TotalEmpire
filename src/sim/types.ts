import type { FactionId, RegionId, TerrainTag, UnitTypeId } from '../data/types.ts'

export type UnitStack = Record<UnitTypeId, number>

export interface RegionState {
  id: RegionId
  owner: FactionId | null
  units: UnitStack
  inactive: UnitStack
  development: number
  recruitedThisTurn: number
  movedThisTurn: boolean
  conqueredRound: number
}

export interface FactionState {
  id: FactionId
  gold: number
  manpower: number
}

export type CampaignStatus = 'playing' | 'won' | 'lost'

export interface GameState {
  version: number
  seed: number
  turn: number
  round: number
  turnOrder: FactionId[]
  activeFactionIndex: number
  regions: Record<RegionId, RegionState>
  factions: Record<FactionId, FactionState>
  status: CampaignStatus
}

export type Command =
  | { type: 'RECRUIT'; faction: FactionId; region: RegionId; unit: UnitTypeId; count: number }
  | { type: 'MOVE'; faction: FactionId; from: RegionId; to: RegionId; units: Partial<UnitStack> }
  | { type: 'DEVELOP'; faction: FactionId; region: RegionId }

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

export interface TurnEvent {
  turn: number
  faction: FactionId
  kind: string
  data: Record<string, number | string>
}

export interface SaveFile {
  version: number
  state: GameState
}

export interface SeededRng {
  next(): number
  state(): number
}

export interface CombatInput {
  seed: number
  attacker: UnitStack
  defender: UnitStack
  defenderIsCapital: boolean
  terrain: TerrainTag
}

export interface CombatResult {
  attackerLosses: UnitStack
  defenderLosses: UnitStack
  winner: 'attacker' | 'defender'
  regionCaptured: boolean
  attackerScore: number
  defenderScore: number
  attackerRoll: number
  defenderRoll: number
  terrain: TerrainTag
  defenderIsCapital: boolean
}

export interface CombatResolver {
  version: number
  resolve(input: CombatInput, rng: SeededRng): CombatResult
}
