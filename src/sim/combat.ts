import type { TerrainTag, UnitDef } from '../data/types.ts'
import type { CombatInput, CombatResolver, CombatResult, UnitStack } from './types.ts'
import { copyStack, scaleStack, stackTotal } from './rules.ts'

export const SCORE_VARIANCE_PERCENT = 15
export const CAPITAL_DEFENSE_MULTIPLIER = 125

const TERRAIN_ATTACK: Record<TerrainTag, number> = {
  plains: 100,
  forest: 90,
  mountain: 80,
  coast: 100,
  desert: 95
}

const TERRAIN_DEFENSE: Record<TerrainTag, number> = {
  plains: 100,
  forest: 115,
  mountain: 125,
  coast: 105,
  desert: 95
}

export interface BattleEstimate {
  attackerBase: number
  defenderBase: number
  attackModifierPercent: number
  defenseTerrainPercent: number
  defenseCapitalPercent: number
  defenseModifierPercent: number
  attackerModified: number
  defenderModified: number
  attackerVariance: number
  defenderVariance: number
  attackerMin: number
  attackerMax: number
  defenderMin: number
  defenderMax: number
  attackerLossRateMin: number
  attackerLossRateMax: number
  defenderLossRateMin: number
  defenderLossRateMax: number
}

export function lossRate(ownScore: number, opponentScore: number): number {
  if (ownScore <= 0 && opponentScore <= 0) return 0
  return Math.max(0, Math.min(100, Math.floor((opponentScore * 100) / Math.max(1, ownScore + opponentScore))))
}

function baseStrength(stack: UnitStack, units: Map<string, UnitDef>, side: 'attack' | 'defense'): number {
  let total = 0
  for (const id of Object.keys(stack).sort()) {
    const definition = units.get(id)
    if (definition) total += stack[id] * (side === 'attack' ? definition.attack : definition.defense)
  }
  return total
}

function varianceFor(base: number): number {
  if (base <= 0) return 0
  return Math.max(1, Math.floor((base * SCORE_VARIANCE_PERCENT) / 100))
}

export function estimateBattle(
  units: UnitDef[],
  attacker: UnitStack,
  defender: UnitStack,
  terrain: TerrainTag,
  defenderIsCapital: boolean
): BattleEstimate {
  const definitions = new Map(units.map((unit) => [unit.id, unit]))
  const attackerBase = baseStrength(attacker, definitions, 'attack')
  const defenderBase = baseStrength(defender, definitions, 'defense')
  const attackModifierPercent = TERRAIN_ATTACK[terrain]
  const defenseTerrainPercent = TERRAIN_DEFENSE[terrain]
  const defenseCapitalPercent = defenderIsCapital ? CAPITAL_DEFENSE_MULTIPLIER : 100
  const defenseModifierPercent = Math.floor((defenseTerrainPercent * defenseCapitalPercent) / 100)
  const attackerModified = Math.floor((attackerBase * attackModifierPercent) / 100)
  const defenderModified = Math.floor((defenderBase * defenseModifierPercent) / 100)
  const attackerVariance = varianceFor(attackerBase)
  const defenderVariance = varianceFor(defenderBase)
  const attackerMin = attackerModified - attackerVariance
  const attackerMax = attackerModified + attackerVariance
  const defenderMin = defenderModified - defenderVariance
  const defenderMax = defenderModified + defenderVariance
  return {
    attackerBase,
    defenderBase,
    attackModifierPercent,
    defenseTerrainPercent,
    defenseCapitalPercent,
    defenseModifierPercent,
    attackerModified,
    defenderModified,
    attackerVariance,
    defenderVariance,
    attackerMin,
    attackerMax,
    defenderMin,
    defenderMax,
    attackerLossRateMin: lossRate(attackerMax, defenderMin),
    attackerLossRateMax: lossRate(attackerMin, defenderMax),
    defenderLossRateMin: lossRate(defenderMax, attackerMin),
    defenderLossRateMax: lossRate(defenderMin, attackerMax)
  }
}

function rollVariance(rng: { next(): number }, base: number): number {
  const variance = varianceFor(base)
  if (variance <= 0) return 0
  return Math.floor(rng.next() * (2 * variance + 1)) - variance
}

function dissolveLosses(losses: UnitStack, committed: UnitStack): UnitStack {
  const result = copyStack(losses)
  for (const id of Object.keys(result)) {
    result[id] = Math.min(result[id], committed[id] ?? 0)
  }
  return result
}

export function createDiceResolver(units: UnitDef[]): CombatResolver {
  return {
    version: 1,
    resolve(input: CombatInput, rng): CombatResult {
      const estimate = estimateBattle(units, input.attacker, input.defender, input.terrain, input.defenderIsCapital)
      const attackerRoll = rollVariance(rng, estimate.attackerBase)
      const defenderRoll = rollVariance(rng, estimate.defenderBase)
      const attackerScore = estimate.attackerModified + attackerRoll
      const defenderScore = estimate.defenderModified + defenderRoll
      const winner = attackerScore > defenderScore ? 'attacker' : 'defender'
      const attackerLosses = scaleStack(input.attacker, lossRate(attackerScore, defenderScore), 100)
      const defenderLosses = scaleStack(input.defender, lossRate(defenderScore, attackerScore), 100)

      return {
        attackerLosses: dissolveLosses(attackerLosses, input.attacker),
        defenderLosses: dissolveLosses(defenderLosses, input.defender),
        winner,
        regionCaptured: winner === 'attacker' && stackTotal(input.defender) > 0,
        attackerScore,
        defenderScore,
        attackerRoll,
        defenderRoll,
        terrain: input.terrain,
        defenderIsCapital: input.defenderIsCapital
      }
    }
  }
}
