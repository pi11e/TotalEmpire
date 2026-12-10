import type { MapDef } from '../data/types.ts'
import { activeFaction } from '../sim/commands.ts'
import { developCost, recruitCap, stackTotal } from '../sim/rules.ts'
import { isPlayerTurn } from '../sim/simulation.ts'
import type { Command, GameState, TurnEvent, UnitStack } from '../sim/types.ts'

export interface PanelCallbacks {
  onRecruit(regionId: string, unitId: string): void
  onDevelop(regionId: string): void
  onMove(from: string, to: string, units: Partial<UnitStack>): void
  onMessage(text: string): void
  onEndTurn(): void
  onContinueAi(): void
  onTogglePauseAi(value: boolean): void
  onSave(): void
  onLoad(): void
  onRestart(): void
  onClear(): void
}

export interface Panel {
  element: HTMLElement
  render(state: GameState, selectedId: string | null, pending: Command[], events: TurnEvent[], message: string, pauseAi: boolean, awaitingAiContinue: boolean): void
}

function describe(command: Command): string {
  if (command.type === 'MOVE') return `MOVE ${command.from} -> ${command.to}`
  if (command.type === 'DEVELOP') return `DEVELOP ${command.region}`
  return `RECRUIT ${command.region} ${command.unit} x${command.count}`
}

const UNIT_ROLES: Record<string, string> = {
  infantry: 'Holds the line: high defence, cheap.',
  cavalry: 'Exploits openings: strong attack, lighter defence.',
  artillery: 'Breakthrough support: highest attack, weak defence, expensive.'
}

function describeEvent(map: MapDef, event: TurnEvent): string {
  const data = event.data
  const regionName = (id: string | number) => map.regions.find((region) => region.id === id)?.name ?? String(id)
  const unitName = (id: string | number) => map.units.find((unit) => unit.id === id)?.name ?? String(id)
  switch (event.kind) {
    case 'INCOME': return `+${data.gold}g +${data.manpower}m from ${regionName(data.region)}`
    case 'RECRUIT': return `Recruited ${data.count} ${unitName(data.unit)} in ${regionName(data.region)}`
    case 'DEVELOP': return `Developed ${regionName(data.region)} to level ${data.development} (-${data.cost}g)`
    case 'MOVE': return `Moved ${data.units} units: ${regionName(data.from)} to ${regionName(data.to)}`
    case 'COMBAT': return `${String(data.attacker)} attacked ${regionName(data.region)} (${String(data.defender)}): score ${data.attackerScore} vs ${data.defenderScore}, rolls ${data.attackerRoll}/${data.defenderRoll}, ${data.terrain}${data.capital ? ', capital' : ''} - ${data.winner === 'attacker' ? 'captured' : 'defender held'}; losses ${data.attackerLosses}/${data.defenderLosses}`
    case 'UPKEEP': return `Upkeep -${data.amount}g (gold ${data.gold}${Number(data.debt) > 0 ? `, debt ${data.debt}` : ''})`
    case 'VICTORY': return `Campaign ${data.winner}`
    case 'REJECTED': return `Rejected ${data.command}: ${data.code}`
    default: return `${event.kind} ${JSON.stringify(data)}`
  }
}

export function createPanel(map: MapDef, callbacks: PanelCallbacks): Panel {
  const element = document.createElement('div')
  element.className = 'side-host'

  return {
    element,
    render(state, selectedId, pending, events, message, pauseAi, awaitingAiContinue) {
      const player = map.factions.find((faction) => faction.isPlayer)
      const playerState = player ? state.factions[player.id] : undefined
      const acting = map.factions.find((faction) => faction.id === activeFaction(state))
      const canOrder = state.status === 'playing' && isPlayerTurn(map, state)
      const selected = selectedId ? map.regions.find((region) => region.id === selectedId) : undefined
      const current = selectedId ? state.regions[selectedId] : undefined
      const owner = current?.owner ? map.factions.find((faction) => faction.id === current.owner) : undefined
      const ownedByPlayer = !!current && !!player && current.owner === player.id
      const enabled = canOrder && ownedByPlayer
      const targets = selected ? [...selected.neighbors, ...selected.seaNeighbors] : []
      const cap = current ? recruitCap(current, state.round) : 0
      const remaining = Math.max(0, cap - (current?.recruitedThisTurn ?? 0))
      const arriving = current ? stackTotal(current.inactive) : 0
      const recent = !!current && current.conqueredRound > 0 && state.round - current.conqueredRound < 2
      const canRecruit = enabled && remaining > 0
      const canMove = enabled && !current?.movedThisTurn && targets.length > 0

      const unitButtons = map.units.map((unit) =>
        `<button data-action="recruit" data-unit="${unit.id}" ${canRecruit ? '' : 'disabled'}>Recruit ${unit.name} (${unit.goldCost}g ${unit.manpowerCost}m)</button>`
      ).join('')

      const targetOptions = targets.map((id) => {
        const definition = map.regions.find((region) => region.id === id)
        return `<option value="${id}">${definition?.name ?? id}</option>`
      }).join('')

      const stackRows = map.units.map((unit) => {
        const count = current?.units[unit.id] ?? 0
        if (count <= 0) return ''
        return `<label class="row"><span>${unit.name} (${count} available)</span><input class="move-count" data-unit="${unit.id}" type="number" min="0" max="${count}" value="0" ${canMove ? '' : 'disabled'}></label>`
      }).join('')

      const pendingList = pending.length === 0
        ? '<div>None</div>'
        : pending.map((command) => `<div>${describe(command)}</div>`).join('')

      const log = events.slice(-30).reverse().map((event) =>
        `<div>[T${event.turn}] ${event.faction}: ${describeEvent(map, event)}</div>`
      ).join('')

      element.innerHTML = `
        <h1>TotalEmpire</h1>
        <div class="panel">
          <div class="row"><strong>Round</strong><span>${state.round}</span></div>
          <div class="row"><strong>Turn</strong><span>${state.turn}</span></div>
          <div class="row"><strong>Active faction</strong><span>${acting?.name ?? activeFaction(state)}</span></div>
          <div class="row"><strong>${player?.name ?? 'Player'} gold</strong><span>${playerState?.gold ?? 0}</span></div>
          <div class="row"><strong>Manpower</strong><span>${playerState?.manpower ?? 0}</span></div>
          <label class="row"><span>Pause after each AI turn</span><input type="checkbox" data-action="pause-ai" ${pauseAi ? 'checked' : ''}></label>
          ${awaitingAiContinue ? '<div class="status">AI turn resolved. Review the log/map, then continue.</div>' : ''}
          ${state.status !== 'playing' ? `<div class="status">Campaign ${state.status.toUpperCase()}</div>` : ''}
        </div>
        <div class="message">${message}</div>
        <h2>Selected region</h2>
        <div class="panel">
          ${selected ? `
            <div class="row"><strong>${selected.name}</strong><span>${owner?.name ?? 'Unowned'}</span></div>
            <div class="row"><strong>Units</strong><span>${current ? stackTotal(current.units) : 0}</span></div>
            <div class="row"><strong>Arriving next turn</strong><span>${arriving} units</span></div>
            <div class="row"><strong>Recruit cap</strong><span>${current?.recruitedThisTurn ?? 0}/${cap} per turn</span></div>
            ${recent ? '<div class="status">Recently captured - recruitment capped</div>' : ''}
            ${current?.movedThisTurn ? '<div>Moved this turn - no further orders from here.</div>' : ''}
            <div class="row"><strong>Development</strong><span>${current?.development ?? 0}</span></div>
            <div class="row"><strong>Yield</strong><span>${selected.baseGold * (current?.development ?? 1)}g / ${selected.baseManpower * (current?.development ?? 1)}m per turn</span></div>
            <div class="row"><strong>Next level</strong><span>+${selected.baseGold}g / +${selected.baseManpower}m per turn (${developCost(current?.development ?? 1)}g)</span></div>
            <div class="row"><strong>Neighbours</strong><span>${targets.map((id) => map.regions.find((region) => region.id === id)?.name ?? id).join(', ')}</span></div>
          ` : '<div>Click a region on the map.</div>'}
        </div>
        <h2>Orders</h2>
        <div class="panel">
          <button data-action="develop" title="Raises development by one level. Yield becomes base yield multiplied by the new level; cost rises with level." ${enabled ? '' : 'disabled'}>Develop region (${developCost(current?.development ?? 1)}g)</button>
          ${unitButtons}
          <div>
            ${stackRows || (selected ? '<div>No units to move.</div>' : '')}
            <select id="move-target" ${canMove ? '' : 'disabled'}>${targetOptions}</select>
            <button data-action="move" ${canMove ? '' : 'disabled'}>Move chosen units</button>
            <button data-action="move-all" ${canMove ? '' : 'disabled'}>Move all units</button>
          </div>
        </div>
        <h2>Unit guide</h2>
        <div class="panel">${map.units.map((unit) => `<div class="row"><span><strong>${unit.name}</strong> - ${UNIT_ROLES[unit.id] ?? ''}</span><span>A${unit.attack} D${unit.defense} · ${unit.goldCost}g/${unit.manpowerCost}m · upkeep ${unit.upkeep}</span></div>`).join('')}</div>
        <h2>Pending orders (this turn)</h2>
        <div class="panel">${pendingList}</div>
        <div>
          <button data-action="end-turn" ${state.status === 'playing' && canOrder && !awaitingAiContinue ? '' : 'disabled'}>End turn</button>
          <button data-action="continue-ai" ${awaitingAiContinue ? '' : 'disabled'}>Continue</button>
          <button class="secondary" data-action="save">Save</button>
          <button class="secondary" data-action="load">Load</button>
          <button class="secondary danger" data-action="restart">Restart game</button>
          <button class="secondary" data-action="clear" ${pending.length > 0 && !awaitingAiContinue ? '' : 'disabled'}>Clear orders</button>
        </div>
        <h2>Event log</h2>
        <div class="panel log">${log}</div>
      `

      element.querySelector<HTMLInputElement>('input[data-action="pause-ai"]')?.addEventListener('change', (event) => {
        callbacks.onTogglePauseAi((event.target as HTMLInputElement).checked)
      })
      element.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((button) => {
        button.addEventListener('click', () => {
          const action = button.dataset.action
          if (action === 'recruit' && selectedId && button.dataset.unit) callbacks.onRecruit(selectedId, button.dataset.unit)
          else if (action === 'develop' && selectedId) callbacks.onDevelop(selectedId)
          else if (action === 'move' && selectedId) {
            const select = element.querySelector<HTMLSelectElement>('#move-target')
            if (!select?.value) return
            const units: Partial<UnitStack> = {}
            element.querySelectorAll<HTMLInputElement>('.move-count').forEach((input) => {
              const count = Number(input.value)
              if (input.dataset.unit && Number.isInteger(count) && count > 0) units[input.dataset.unit] = count
            })
            if (Object.keys(units).length === 0) {
              callbacks.onMessage('Choose at least one unit to move.')
              return
            }
            callbacks.onMove(selectedId, select.value, units)
          } else if (action === 'move-all' && selectedId) {
            const select = element.querySelector<HTMLSelectElement>('#move-target')
            if (select?.value) callbacks.onMove(selectedId, select.value, { ...current?.units })
          } else if (action === 'end-turn') callbacks.onEndTurn()
          else if (action === 'continue-ai') callbacks.onContinueAi()
          else if (action === 'save') callbacks.onSave()
          else if (action === 'load') callbacks.onLoad()
          else if (action === 'restart') callbacks.onRestart()
          else if (action === 'clear') callbacks.onClear()
        })
      })
    }
  }
}
