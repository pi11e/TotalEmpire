import type { MapDef } from '../data/types.ts'
import { stackTotal } from '../sim/rules.ts'
import type { GameState } from '../sim/types.ts'

export interface Hud {
  element: HTMLElement
  render(state: GameState): void
}

export function createHud(map: MapDef): Hud {
  const element = document.createElement('div')
  element.className = 'hud'

  return {
    element,
    render(state) {
      const player = map.factions.find((faction) => faction.isPlayer)
      const playerState = player ? state.factions[player.id] : undefined
      let incomeGold = 0
      let incomeManpower = 0
      let upkeep = 0

      for (const definition of map.regions) {
        const region = state.regions[definition.id]
        if (player && region.owner !== player.id) continue
        incomeGold += definition.baseGold * region.development
        incomeManpower += definition.baseManpower * region.development
        for (const id of Object.keys(region.units).sort()) {
          const unit = map.units.find((candidate) => candidate.id === id)
          if (unit) upkeep += unit.upkeep * region.units[id]
        }
      }

      const acting = map.factions.find((faction) => faction.id === state.turnOrder[state.activeFactionIndex])
      const legend = map.factions.map((faction) => {
        const count = map.regions.filter((definition) => state.regions[definition.id].owner === faction.id).length
        return `<div class="legend-item"><span class="swatch" style="background:${faction.color}"></span><span>${faction.name}</span><strong>${count}</strong></div>`
      }).join('')
      let arriving = 0
      for (const definition of map.regions) {
        const region = state.regions[definition.id]
        if (player && region.owner === player.id) arriving += stackTotal(region.inactive)
      }
      const gold = playerState?.gold ?? 0

      element.innerHTML = `
        <div class="hud-row">
          <div class="hud-card ${gold < 0 ? 'debt' : ''}">
            <span class="hud-label">GOLD</span>
            <span class="hud-value">${gold}</span>
            <span class="hud-sub">+${incomeGold} income &nbsp; -${upkeep} upkeep</span>
          </div>
          <div class="hud-card">
            <span class="hud-label">MANPOWER</span>
            <span class="hud-value">${playerState?.manpower ?? 0}</span>
            <span class="hud-sub">+${incomeManpower} per turn</span>
          </div>
          <div class="hud-card">
            <span class="hud-label">ARRIVING NEXT TURN</span>
            <span class="hud-value">${arriving}</span>
            <span class="hud-sub">recruits and resting troops</span>
          </div>
          <div class="hud-card">
            <span class="hud-label">ROUND / TURN</span>
            <span class="hud-value compact">${state.round} / ${state.turn}</span>
            <span class="hud-sub">${player?.name ?? 'Player'} campaign</span>
          </div>
          <div class="hud-card">
            <span class="hud-label">ACTIVE FACTION</span>
            <span class="hud-value compact">${acting?.name ?? state.turnOrder[state.activeFactionIndex]}</span>
            <span class="hud-sub">${state.status === 'playing' ? 'Orders open' : state.status.toUpperCase()}</span>
          </div>
        </div>
        <div class="legend">${legend}<div class="legend-note"><span class="line-solid"></span> land border <span class="line-dashed"></span> sea lane</div></div>
      `
    }
  }
}
