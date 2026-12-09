import test from 'node:test'
import assert from 'node:assert/strict'
import { M1_MAP } from '../data/m1-map.ts'
import { createDiceResolver, estimateBattle } from './combat.ts'
import { createRng } from './rng.ts'
import { stackTotal } from './rules.ts'

const INPUT = {
  seed: 7,
  attacker: { infantry: 3, cavalry: 1 },
  defender: { infantry: 2 },
  defenderIsCapital: true,
  terrain: 'plains' as const
}

test('v1 resolver is deterministic and matches the golden result', () => {
  const resolver = createDiceResolver(M1_MAP.units)
  const first = resolver.resolve(INPUT, createRng(7))
  const second = resolver.resolve(INPUT, createRng(7))
  assert.deepEqual(first, second)
  assert.deepEqual(first, {
    attackerLosses: { infantry: 2 },
    defenderLosses: { infantry: 2 },
    winner: 'attacker',
    regionCaptured: true,
    attackerScore: 12,
    defenderScore: 6,
    attackerRoll: -1,
    defenderRoll: -1,
    terrain: 'plains',
    defenderIsCapital: true
  })
})

test('losses never exceed committed units across many seeds', () => {
  const resolver = createDiceResolver(M1_MAP.units)
  for (let seed = 0; seed < 100; seed++) {
    const result = resolver.resolve({ ...INPUT, seed }, createRng(seed))
    for (const id of Object.keys(result.attackerLosses)) {
      assert.ok(result.attackerLosses[id] <= INPUT.attacker[id as keyof typeof INPUT.attacker])
    }
    for (const id of Object.keys(result.defenderLosses)) {
      assert.ok(result.defenderLosses[id] <= INPUT.defender[id as keyof typeof INPUT.defender])
    }
    assert.ok(stackTotal(result.attackerLosses) <= stackTotal(INPUT.attacker))
    assert.ok(stackTotal(result.defenderLosses) <= stackTotal(INPUT.defender))
    assert.equal(result.regionCaptured, result.winner === 'attacker')
  }
})

test('capital and terrain modifiers affect the outcome', () => {
  const resolver = createDiceResolver(M1_MAP.units)
  const base = { seed: 1, attacker: { infantry: 3 }, defender: { infantry: 3 }, defenderIsCapital: true, terrain: 'plains' as const }
  assert.equal(resolver.resolve(base, createRng(1)).winner, 'defender')
  assert.equal(resolver.resolve({ ...base, defenderIsCapital: false }, createRng(1)).winner, 'attacker')

  const openGround = { seed: 1, attacker: { infantry: 1 }, defender: { infantry: 1 }, defenderIsCapital: false, terrain: 'plains' as const }
  assert.equal(resolver.resolve(openGround, createRng(1)).winner, 'attacker')
  assert.equal(resolver.resolve({ ...openGround, terrain: 'mountain' }, createRng(1)).winner, 'defender')
})

test('estimateBattle explains score components without consuming RNG', () => {
  const estimate = estimateBattle(M1_MAP.units, { infantry: 3, cavalry: 1 }, { infantry: 2 }, 'plains', true)
  assert.deepEqual(estimate, {
    attackerBase: 13,
    defenderBase: 6,
    attackModifierPercent: 100,
    defenseTerrainPercent: 100,
    defenseCapitalPercent: 125,
    defenseModifierPercent: 125,
    attackerModified: 13,
    defenderModified: 7,
    attackerVariance: 1,
    defenderVariance: 1,
    attackerMin: 12,
    attackerMax: 14,
    defenderMin: 6,
    defenderMax: 8,
    attackerLossRateMin: 30,
    attackerLossRateMax: 40,
    defenderLossRateMin: 60,
    defenderLossRateMax: 70
  })
})

test('undefended capture causes no attacker losses', () => {
  const resolver = createDiceResolver(M1_MAP.units)
  const result = resolver.resolve({ seed: 1, attacker: { cavalry: 2 }, defender: {}, defenderIsCapital: false, terrain: 'plains' }, createRng(1))
  assert.equal(result.winner, 'attacker')
  assert.deepEqual(result.attackerLosses, {})
  assert.deepEqual(result.defenderLosses, {})
})
