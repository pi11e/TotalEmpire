import test from 'node:test'
import assert from 'node:assert/strict'
import { M1_MAP } from '../data/m1-map.ts'
import { chooseAiCommands } from './ai.ts'
import { validateCommand, validateCommands } from './commands.ts'
import { isPlayerTurn, resolveTurn, startFactionTurn } from './simulation.ts'
import { deserialize, serialize } from './save.ts'
import { createInitialState } from './state.ts'
import type { Command, GameState } from './types.ts'

const GOLDEN_COMMANDS: Command[] = [
  { type: 'RECRUIT', faction: 'hanseatic', region: 'western_europe', unit: 'infantry', count: 1 },
  { type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'north_africa', units: { infantry: 2 } }
]

test('golden trace: recruit, sea move, and arrival rest', () => {
  const result = resolveTurn(M1_MAP, createInitialState(M1_MAP, 42), GOLDEN_COMMANDS)
  assert.deepEqual(result.state.factions.hanseatic, { id: 'hanseatic', gold: 13, manpower: 5 })
  assert.deepEqual(result.state.regions.western_europe, {
    id: 'western_europe', owner: 'hanseatic', units: {}, inactive: { infantry: 1 },
    development: 1, recruitedThisTurn: 1, movedThisTurn: true, conqueredRound: 0
  })
  assert.deepEqual(result.state.regions.north_africa, {
    id: 'north_africa', owner: 'hanseatic', units: {}, inactive: { infantry: 2 },
    development: 1, recruitedThisTurn: 0, movedThisTurn: false, conqueredRound: 1
  })
  assert.equal(result.state.activeFactionIndex, 1)
  assert.equal(result.state.round, 1)
  assert.equal(result.state.turn, 2)
  assert.deepEqual(result.events, [
    { turn: 1, faction: 'hanseatic', kind: 'INCOME', data: { region: 'western_europe', gold: 6, manpower: 3 } },
    { turn: 1, faction: 'hanseatic', kind: 'RECRUIT', data: { region: 'western_europe', unit: 'infantry', count: 1 } },
    { turn: 1, faction: 'hanseatic', kind: 'MOVE', data: { from: 'western_europe', to: 'north_africa', units: 2 } },
    { turn: 1, faction: 'hanseatic', kind: 'UPKEEP', data: { amount: 0, gold: 13, debt: 0 } }
  ])
})

test('replaying the same seed and commands is byte-identical', () => {
  const initial = createInitialState(M1_MAP, 42)
  const first = resolveTurn(M1_MAP, initial, GOLDEN_COMMANDS)
  const replay = resolveTurn(M1_MAP, deserialize(serialize(initial)), GOLDEN_COMMANDS)
  assert.deepEqual(first.state, replay.state)
  assert.deepEqual(first.events, replay.events)
})

test('invalid commands are rejected with stable codes', () => {
  const state = createInitialState(M1_MAP, 42)
  const foreign: Command = { type: 'RECRUIT', faction: 'zanzibar', region: 'western_europe', unit: 'infantry', count: 1 }
  assert.equal(validateCommand(M1_MAP, state, foreign), 'NOT_ACTIVE_FACTION')
  assert.equal(validateCommand(M1_MAP, state, {
    type: 'RECRUIT', faction: 'hanseatic', region: 'eastern_europe', unit: 'infantry', count: 1
  }), 'NOT_OWNER')
  assert.equal(validateCommand(M1_MAP, state, {
    type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'russia', units: { infantry: 1 }
  }), 'NOT_ADJACENT')
  const result = resolveTurn(M1_MAP, state, [foreign])
  assert.ok(result.events.some((event) => event.kind === 'REJECTED' && event.data.code === 'NOT_ACTIVE_FACTION'))
})

test('unpaid upkeep drives gold negative and blocks spending', () => {
  const state = createInitialState(M1_MAP, 42)
  state.factions.hanseatic.gold = 0
  state.regions.western_europe.units = { infantry: 10 }
  const result = resolveTurn(M1_MAP, state, [])
  assert.equal(result.state.factions.hanseatic.gold, -4)
  assert.deepEqual(result.events.find((event) => event.kind === 'UPKEEP')?.data, {
    amount: 10, gold: -4, debt: 4
  })
  const blocked = createInitialState(M1_MAP, 42)
  blocked.factions.hanseatic.gold = -4
  assert.equal(validateCommand(M1_MAP, blocked, {
    type: 'RECRUIT', faction: 'hanseatic', region: 'western_europe', unit: 'infantry', count: 1
  }), 'NEGATIVE_GOLD_SPENDING')
})

test('failed attack retreats surviving attackers into the origin inactive pool', () => {
  const state = createInitialState(M1_MAP, 0)
  state.regions.western_europe.units = { infantry: 5 }
  state.regions.eastern_europe.units = { infantry: 4 }
  const result = resolveTurn(M1_MAP, state, [{
    type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'eastern_europe', units: { infantry: 5 }
  }])
  const combat = result.events.find((event) => event.kind === 'COMBAT')
  assert.equal(combat?.data.winner, 'defender')
  assert.equal(combat?.data.retreated, 2)
  assert.deepEqual(result.state.regions.western_europe.units, {})
  assert.deepEqual(result.state.regions.western_europe.inactive, { infantry: 2 })
  assert.equal(result.state.regions.eastern_europe.owner, 'bohemia')
})

test('preview orders apply costs without income, upkeep or turn advance', () => {
  const initial = createInitialState(M1_MAP, 42)
  const result = resolveTurn(M1_MAP, initial, [{
    type: 'RECRUIT', faction: 'hanseatic', region: 'western_europe', unit: 'infantry', count: 1
  }], { preview: true })
  assert.equal(result.state.factions.hanseatic.gold, 7)
  assert.equal(result.state.factions.hanseatic.manpower, 2)
  assert.equal(result.state.regions.western_europe.units.infantry, 2)
  assert.equal(result.state.regions.western_europe.inactive.infantry, 1)
  assert.equal(result.state.turn, 1)
  assert.equal(result.state.round, 1)
  assert.equal(result.state.activeFactionIndex, 0)
  assert.ok(!result.events.some((event) => event.kind === 'INCOME' || event.kind === 'UPKEEP'))
})

test('recruitment is capped, blocked at the cap, and resets at turn start', () => {
  const state = createInitialState(M1_MAP, 42)
  state.regions.western_europe.development = 3
  state.factions.hanseatic.gold = 100
  state.factions.hanseatic.manpower = 100
  const recruit: Command = { type: 'RECRUIT', faction: 'hanseatic', region: 'western_europe', unit: 'infantry', count: 1 }
  assert.equal(validateCommand(M1_MAP, state, recruit), null)
  const preview = resolveTurn(M1_MAP, state, [recruit, recruit, recruit], { preview: true }).state
  assert.equal(preview.regions.western_europe.recruitedThisTurn, 3)
  assert.equal(validateCommand(M1_MAP, preview, recruit), 'RECRUIT_CAP')
  const next = startFactionTurn(M1_MAP, preview)
  assert.equal(next.regions.western_europe.recruitedThisTurn, 0)
  assert.equal(next.regions.western_europe.units.infantry, 5)
  assert.deepEqual(next.regions.western_europe.inactive, {})
})

test('recently captured regions are capped at one recruit per turn', () => {
  const state = createInitialState(M1_MAP, 42)
  state.regions.western_europe.development = 4
  state.regions.western_europe.conqueredRound = state.round
  assert.equal(validateCommand(M1_MAP, state, {
    type: 'RECRUIT', faction: 'hanseatic', region: 'western_europe', unit: 'infantry', count: 1
  }), null)
  assert.equal(validateCommand(M1_MAP, state, {
    type: 'RECRUIT', faction: 'hanseatic', region: 'western_europe', unit: 'infantry', count: 2
  }), 'RECRUIT_CAP')
})

test('only one move or attack can be issued from a region per turn', () => {
  const state = createInitialState(M1_MAP, 42)
  const first: Command = { type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'north_africa', units: { infantry: 1 } }
  const preview = resolveTurn(M1_MAP, state, [first], { preview: true }).state
  assert.equal(preview.regions.western_europe.movedThisTurn, true)
  assert.equal(validateCommand(M1_MAP, preview, {
    type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'south_america', units: { infantry: 1 }
  }), 'MOVED_ALREADY')
})

test('arrived units rest until the following turn', () => {
  const state = createInitialState(M1_MAP, 42)
  const preview = resolveTurn(M1_MAP, state, [{
    type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'north_africa', units: { infantry: 2 }
  }], { preview: true }).state
  assert.deepEqual(preview.regions.north_africa.units, {})
  assert.deepEqual(preview.regions.north_africa.inactive, { infantry: 2 })
  assert.equal(preview.regions.north_africa.conqueredRound, 1)
  const next = startFactionTurn(M1_MAP, preview)
  assert.deepEqual(next.regions.north_africa.units, { infantry: 2 })
  assert.deepEqual(next.regions.north_africa.inactive, {})
})

test('inactive units are lost when a region changes owner', () => {
  const state = createInitialState(M1_MAP, 42)
  state.regions.north_africa.inactive = { infantry: 4 }
  const result = resolveTurn(M1_MAP, state, [{
    type: 'MOVE', faction: 'hanseatic', from: 'western_europe', to: 'north_africa', units: { infantry: 1 }
  }], { preview: true })
  assert.deepEqual(result.state.regions.north_africa.inactive, { infantry: 1 })
})

test('save round-trip preserves mid-round state and rejects unknown versions', () => {
  const state = createInitialState(M1_MAP, 42)
  state.turn = 7
  state.round = 2
  state.activeFactionIndex = 3
  assert.deepEqual(deserialize(serialize(state)), state)
  assert.throws(() => deserialize({ version: 2, state }), /UNKNOWN_SAVE_VERSION/)
})

test('AI produces legal deterministic commands', () => {
  const state = createInitialState(M1_MAP, 42)
  state.activeFactionIndex = 1
  const first = chooseAiCommands(M1_MAP, state, 'new_granada')
  assert.deepEqual(first, chooseAiCommands(M1_MAP, state, 'new_granada'))
  assert.ok(first.length > 0)
  assert.deepEqual(validateCommands(M1_MAP, state, first), { valid: true, errors: [] })
})

test('ten alternating turns are reproducible', () => {
  const play = (): GameState => {
    let state = createInitialState(M1_MAP, 42)
    for (let step = 0; step < 10; step++) {
      const faction = state.turnOrder[state.activeFactionIndex]
      const commands = isPlayerTurn(M1_MAP, state) ? [] : chooseAiCommands(M1_MAP, state, faction)
      state = resolveTurn(M1_MAP, state, commands).state
    }
    return state
  }
  assert.deepEqual(play(), play())
})
