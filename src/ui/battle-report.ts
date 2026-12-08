import type { MapDef } from '../data/types.ts'
import type { TurnEvent } from '../sim/types.ts'

export interface BattleReport {
  element: HTMLElement
  show(events: TurnEvent[]): void
  hide(): void
}

export function createBattleReport(map: MapDef): BattleReport {
  const element = document.createElement('div')
  element.className = 'battle-report hidden'

  const factionName = (id: string | number) => map.factions.find((faction) => faction.id === id)?.name ?? String(id)
  const regionName = (id: string | number) => map.regions.find((region) => region.id === id)?.name ?? String(id)

  return {
    element,
    show(events) {
      const battles = events.filter((event) => event.kind === 'COMBAT')
      if (battles.length === 0) return
      const entries = battles.map((event) => {
        const data = event.data
        const result = data.winner === 'attacker' ? 'Attacker captured the region' : 'Defender held the region'
        return `
          <div class="battle-entry">
            <h3>${factionName(event.faction)} attacked ${regionName(data.region)} (${factionName(data.defender)})</h3>
            <div class="row"><span>Attack score</span><span>${data.attackerScore} (roll ${data.attackerRoll})</span></div>
            <div class="row"><span>Defence score</span><span>${data.defenderScore} (roll ${data.defenderRoll})</span></div>
            <div class="row"><span>Modifiers</span><span>${data.terrain}${data.capital ? ', capital defence' : ''}</span></div>
            <div class="row"><span>Losses</span><span>attacker ${data.attackerLosses} / defender ${data.defenderLosses}</span></div>
            <div class="row"><strong>Result</strong><strong>${result}</strong></div>
          </div>
        `
      }).join('')

      element.innerHTML = `
        <div class="battle-dialog">
          <h2>Battle report</h2>
          <div class="battle-hint">Higher score wins; ties favour the defender. Scores include unit strength, terrain, capital defence and the dice roll.</div>
          ${entries}
          <button data-action="close">Close</button>
        </div>
      `
      element.classList.remove('hidden')
      const close = element.querySelector<HTMLButtonElement>('button[data-action="close"]')
      close?.addEventListener('click', () => element.classList.add('hidden'))
    },
    hide() {
      element.classList.add('hidden')
    }
  }
}
