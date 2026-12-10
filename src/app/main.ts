import { M1_MAP } from '../data/m1-map.ts'
import { chooseAiCommands } from '../sim/ai.ts'
import { activeFaction, validateCommand } from '../sim/commands.ts'
import { estimateBattle } from '../sim/combat.ts'
import { fromPartial } from '../sim/rules.ts'
import { deserialize, serialize } from '../sim/save.ts'
import { isPlayerTurn, resolveTurn, startFactionTurn } from '../sim/simulation.ts'
import { createInitialState } from '../sim/state.ts'
import type { Command, GameState, SaveFile, TurnEvent } from '../sim/types.ts'
import { createBattleReport } from '../ui/battle-report.ts'
import { createHud } from '../ui/hud.ts'
import { createMapView } from '../ui/map.ts'
import { createPanel } from '../ui/panel.ts'
import { injectStyles } from '../ui/style.ts'

const STORAGE_KEY = 'totalempire-save'
const INITIAL_SEED = 42
const root = document.getElementById('app')
if (!root) throw new Error('MISSING_APP_ROOT')

injectStyles()
root.classList.add('layout')
const mapHost = document.createElement('div')
mapHost.className = 'map-host'
root.appendChild(mapHost)

let state: GameState = createInitialState(M1_MAP, INITIAL_SEED)
let selectedId: string | null = M1_MAP.factions.find((faction) => faction.isPlayer)?.startingRegions[0] ?? null
let pending: Command[] = []
let events: TurnEvent[] = []
let message = ''

function playerId(): string {
  const faction = M1_MAP.factions.find((candidate) => candidate.isPlayer)
  if (!faction) throw new Error('NO_PLAYER_FACTION')
  return faction.id
}

let projected = startFactionTurn(M1_MAP, state)
let pauseAfterAiTurn = false
let awaitingAiContinue = false
let playerTurnStartEventCount = 0

function queue(command: Command): void {
  const error = validateCommand(M1_MAP, projected, command)
  if (error) {
    message = `Order rejected: ${error}`
    render()
    return
  }
  if (command.type === 'MOVE') {
    const destination = projected.regions[command.to]
    if (destination && destination.owner !== null && destination.owner !== command.faction) {
      const regionDef = M1_MAP.regions.find((region) => region.id === command.to)
      const defenderDef = M1_MAP.factions.find((faction) => faction.id === destination.owner)
      const attackerDef = M1_MAP.factions.find((faction) => faction.id === command.faction)
      if (regionDef) {
        const committed = fromPartial(command.units)
        const capital = defenderDef?.startingRegions[0] === command.to
        const estimate = estimateBattle(M1_MAP.units, committed, destination.units, regionDef.terrain, capital)
        battleReport.showEstimate({
          attacker: attackerDef?.name ?? command.faction,
          defender: defenderDef?.name ?? 'Unowned',
          region: regionDef.name,
          terrain: regionDef.terrain,
          capital,
          units: committed,
          estimate,
          onConfirm() {
            projected = resolveTurn(M1_MAP, projected, [command], { preview: true }).state
            pending.push(command)
            message = ''
            render()
          }
        })
        return
      }
    }
  }
  projected = resolveTurn(M1_MAP, projected, [command], { preview: true }).state
  pending.push(command)
  message = ''
  render()
}

function render(): void {
  const latestTurn = events.reduce((maximum, event) => Math.max(maximum, event.turn), 0)
  const moveEvents = events.filter((event) =>
    event.turn === latestTurn && (event.kind === 'MOVE' || event.kind === 'COMBAT')
  )
  mapView.render(projected, selectedId, moveEvents)
  hud.render(projected)
  panel.render(projected, selectedId, pending, events, message, pauseAfterAiTurn, awaitingAiContinue)
}

function showPlayerBattles(): void {
  const player = playerId()
  const battles = events.slice(playerTurnStartEventCount).filter((event) => event.kind === 'COMBAT' && (event.data.attacker === player || event.data.defender === player))
  if (battles.length > 0) battleReport.show(battles)
}

function finishTurnCycle(): void {
  projected = startFactionTurn(M1_MAP, state)
  awaitingAiContinue = false
  message = state.status === 'playing' ? '' : `Campaign ${state.status}`
  render()
  showPlayerBattles()
}

function runAiTurns(): void {
  while (state.status === 'playing' && !isPlayerTurn(M1_MAP, state)) {
    const faction = activeFaction(state)
    const step = resolveTurn(M1_MAP, state, chooseAiCommands(M1_MAP, state, faction))
    state = step.state
    events = [...events, ...step.events]
    if (pauseAfterAiTurn && state.status === 'playing') {
      projected = startFactionTurn(M1_MAP, state)
      awaitingAiContinue = true
      const next = isPlayerTurn(M1_MAP, state) ? 'Your turn is next.' : 'Another AI turn is next.'
      message = `${M1_MAP.factions.find((candidate) => candidate.id === faction)?.name ?? faction} turn resolved. ${next}`
      render()
      return
    }
  }
  finishTurnCycle()
}

const mapView = createMapView(M1_MAP, (id) => {
  selectedId = id
  render()
})
mapHost.appendChild(mapView.element)

const hud = createHud(M1_MAP)
mapHost.appendChild(hud.element)

const battleReport = createBattleReport(M1_MAP)
root.appendChild(battleReport.element)

const panel = createPanel(M1_MAP, {
  onRecruit(regionId, unitId) {
    if (awaitingAiContinue) return
    queue({ type: 'RECRUIT', faction: playerId(), region: regionId, unit: unitId, count: 1 })
  },
  onDevelop(regionId) {
    if (awaitingAiContinue) return
    queue({ type: 'DEVELOP', faction: playerId(), region: regionId })
  },
  onMove(from, to, units) {
    if (awaitingAiContinue) return
    queue({ type: 'MOVE', faction: playerId(), from, to, units })
  },
  onMessage(text) {
    message = text
    render()
  },
  onEndTurn() {
    if (awaitingAiContinue) return
    playerTurnStartEventCount = events.length
    const first = resolveTurn(M1_MAP, state, pending)
    state = first.state
    events = [...events, ...first.events]
    pending = []
    runAiTurns()
  },
  onContinueAi() {
    if (!awaitingAiContinue) return
    awaitingAiContinue = false
    runAiTurns()
  },
  onTogglePauseAi(value) {
    pauseAfterAiTurn = value
    render()
  },
  onSave() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serialize(state)))
    message = 'Saved.'
    render()
  },
  onLoad() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) throw new Error('NO_SAVE')
      state = deserialize(JSON.parse(raw) as SaveFile)
      projected = startFactionTurn(M1_MAP, state)
      pending = []
      events = []
      awaitingAiContinue = false
      playerTurnStartEventCount = 0
      battleReport.hide()
      message = 'Loaded.'
    } catch {
      message = 'Load failed.'
    }
    render()
  },
  onRestart() {
    if (!window.confirm('Restart the campaign? Unsaved progress will be lost.')) return
    state = createInitialState(M1_MAP, INITIAL_SEED)
    projected = startFactionTurn(M1_MAP, state)
    selectedId = M1_MAP.factions.find((faction) => faction.isPlayer)?.startingRegions[0] ?? null
    pending = []
    events = []
    awaitingAiContinue = false
    playerTurnStartEventCount = 0
    battleReport.hide()
    message = 'Campaign restarted.'
    render()
  },
  onClear() {
    if (awaitingAiContinue) return
    pending = []
    projected = startFactionTurn(M1_MAP, state)
    message = ''
    render()
  }
})
root.appendChild(panel.element)

render()
