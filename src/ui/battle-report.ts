import type { MapDef } from '../data/types.ts'
import type { BattleEstimate } from '../sim/combat.ts'
import type { TurnEvent, UnitStack } from '../sim/types.ts'
import { stackTotal } from '../sim/rules.ts'

export interface BattleReport {
  element: HTMLElement
  show(events: TurnEvent[]): void
  showEstimate(input: {
    attacker: string
    defender: string
    region: string
    terrain: string
    capital: boolean
    units: UnitStack
    estimate: BattleEstimate
    onConfirm(): void
  }): void
  hide(): void
}

export function createBattleReport(map: MapDef): BattleReport {
  const element = document.createElement('div')
  element.className = 'battle-report hidden'

  const factionName = (id: string | number) => map.factions.find((faction) => faction.id === id)?.name ?? String(id)
  const regionName = (id: string | number) => map.regions.find((region) => region.id === id)?.name ?? String(id)
  const unitName = (id: string) => map.units.find((unit) => unit.id === id)?.name ?? id
  const stackLine = (stack: UnitStack) => Object.keys(stack).sort().map((id) => `${stack[id]} ${unitName(id)}`).join(', ') || 'None'

  return {
    element,
    show(events) {
      const battles = events.filter((event) => event.kind === 'COMBAT')
      if (battles.length === 0) return
      const entries = battles.map((event) => {
        const data = event.data
        const result = data.winner === 'attacker' ? 'Attacker captured the region' : 'Defender held the region (survivors retreated)'
        return `
          <div class="battle-entry">
            <h3>${factionName(data.attacker)} attacked ${regionName(data.region)} (defender: ${factionName(data.defender)})</h3>
            <div class="row"><span>Attacker score</span><span>${data.attackerScore} = strength × terrain + roll (${data.attackerRoll})</span></div>
            <div class="row"><span>Defender score</span><span>${data.defenderScore} = strength × terrain${data.capital ? ' × capital' : ''} + roll (${data.defenderRoll})</span></div>
            <div class="row"><span>Terrain / capital</span><span>${data.terrain}${data.capital ? ', capital defence bonus' : ', no capital bonus'}</span></div>
            <div class="row"><span>Losses</span><span>attacker ${data.attackerLosses} / defender ${data.defenderLosses}</span></div>
            <div class="row"><strong>Result</strong><strong>${result}</strong></div>
            <div class="battle-hint">Higher final score wins. Ties favour the defender. Roll is a seeded dice value (±15% of base strength).</div>
          </div>
        `
      }).join('')

      element.innerHTML = `
        <div class="battle-dialog">
          <h2>Battle report</h2>
          ${entries}
          <button data-action="close">Close</button>
        </div>
      `
      element.classList.remove('hidden')
      const close = element.querySelector<HTMLButtonElement>('button[data-action="close"]')
      close?.addEventListener('click', () => element.classList.add('hidden'))
    },
    showEstimate(input) {
      const e = input.estimate
      element.innerHTML = `
        <div class="battle-dialog">
          <h2>Attack preview</h2>
          <div class="battle-entry">
            <h3>${input.attacker} attacks ${input.region} (defender: ${input.defender})</h3>
            <div class="row"><span>Your force</span><span>${stackTotal(input.units)} units: ${stackLine(input.units)}</span></div>
            <div class="row"><span>Attacker base strength</span><span>${e.attackerBase} (unit attack values)</span></div>
            <div class="row"><span>Defender base strength</span><span>${e.defenderBase} (unit defence values)</span></div>
            <div class="row"><span>Terrain modifiers</span><span>attack ${e.attackModifierPercent}% / defence ${e.defenseTerrainPercent}% (${input.terrain})</span></div>
            <div class="row"><span>Capital modifier</span><span>${input.capital ? `${e.defenseCapitalPercent}% (defending capital)` : 'none'}</span></div>
            <div class="row"><span>Score after modifiers</span><span>attacker ${e.attackerModified} / defender ${e.defenderModified}</span></div>
            <div class="row"><span>Dice roll range</span><span>attacker ${e.attackerMin}..${e.attackerMax} / defender ${e.defenderMin}..${e.defenderMax}</span></div>
            <div class="row"><span>Estimated losses</span><span>attacker ${e.attackerLossRateMin}-${e.attackerLossRateMax}% / defender ${e.defenderLossRateMin}-${e.defenderLossRateMax}% (depends on roll)</span></div>
            <div class="row"><strong>Possible outcomes</strong><strong>${e.attackerMax <= e.defenderMin ? 'Defender likely to hold' : e.attackerMin > e.defenderMax ? 'Attacker likely to win' : 'Contested (depends on roll)'}</strong></div>
            <div class="battle-hint">Final score = strength × terrain modifier${input.capital ? ' × capital modifier' : ''} + dice roll. Losses come from score ratio (no pre-committed attack loss). Dice roll is seeded and resolved only if you commit. Ties favour the defender.</div>
          </div>
          <div class="row"><button data-action="cancel" class="secondary">Cancel</button><button data-action="confirm">Commit attack</button></div>
        </div>
      `
      element.classList.remove('hidden')
      element.querySelector<HTMLButtonElement>('button[data-action="cancel"]')?.addEventListener('click', () => element.classList.add('hidden'))
      element.querySelector<HTMLButtonElement>('button[data-action="confirm"]')?.addEventListener('click', () => {
        element.classList.add('hidden')
        input.onConfirm()
      })
    },
    hide() {
      element.classList.add('hidden')
    }
  }
}
