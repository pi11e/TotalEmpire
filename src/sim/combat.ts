import type { TerrainTag, UnitDef } from '../data/types.ts'
import type { CombatInput, CombatResolver, CombatResult, UnitStack } from './types.ts'
import { copyStack, scaleStack, stackTotal } from './rules.ts'

export const SCORE_VARIANCE_PERCENT = 15
export const ATTACKER_LOSS_RATE = 60
export const DEFENDER_LOSS_RATE = 30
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

function rollVariance(rng: { next(): number }, base: number): number {
  const variance = Math.max(1, Math.floor((base * SCORE_VARIANCE_PERCENT) / 100))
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
      const definitions = new Map(units.map((unit) => [unit.id, unit]))
      let attackBase = 0
      let defenseBase = 0
      for (const id of Object.keys(input.attacker).sort()) {
        const definition = definitions.get(id)
        if (definition) attackBase += input.attacker[id] * definition.attack
      }
      for (const id of Object.keys(input.defender).sort()) {
        const definition = definitions.get(id)
        if (definition) defenseBase += input.defender[id] * definition.defense
      }

      const attackModifier = TERRAIN_ATTACK[input.terrain]
      const capitalModifier = input.defenderIsCapital ? CAPITAL_DEFENSE_MULTIPLIER : 100
      const defenseModifier = Math.floor((TERRAIN_DEFENSE[input.terrain] * capitalModifier) / 100)
      const attackerRoll = rollVariance(rng, attackBase)
      const defenderRoll = rollVariance(rng, defenseBase)
      const attackerScore = Math.floor((attackBase * attackModifier) / 100) + attackerRoll
      const defenderScore = Math.floor((defenseBase * defenseModifier) / 100) + defenderRoll
      const winner = attackerScore > defenderScore ? 'attacker' : 'defender'

      let attackerLosses: UnitStack
      let defenderLosses: UnitStack
      if (winner === 'attacker') {
        attackerLosses = scaleStack(input.attacker, ATTACKER_LOSS_RATE, 100)
        defenderLosses = copyStack(input.defender)
      } else {
        attackerLosses = scaleStack(input.attacker, ATTACKER_LOSS_RATE, 100)
        defenderLosses = scaleStack(input.defender, DEFENDER_LOSS_RATE, 100)
      }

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
