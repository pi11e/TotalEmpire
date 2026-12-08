import type { RegionState, UnitStack } from './types.ts'

export const DEVELOP_BASE_COST = 6
export const RECENT_CONQUEST_CAP = 1

export function recruitCap(region: RegionState, round: number): number {
  if (region.conqueredRound > 0 && round - region.conqueredRound < 2) return RECENT_CONQUEST_CAP
  return region.development
}

export function developCost(development: number): number {
  return DEVELOP_BASE_COST * development
}

export function stackTotal(stack: UnitStack): number {
  let total = 0
  for (const count of Object.values(stack)) {
    if (count > 0) total += count
  }
  return total
}

export function fromPartial(stack: Partial<UnitStack>): UnitStack {
  const result: UnitStack = {}
  for (const id of Object.keys(stack).sort()) {
    const count = stack[id]
    if (count !== undefined && count > 0) result[id] = count
  }
  return result
}

export function copyStack(stack: UnitStack): UnitStack {
  const result: UnitStack = {}
  for (const id of Object.keys(stack).sort()) {
    if (stack[id] > 0) result[id] = stack[id]
  }
  return result
}

export function addStack(left: UnitStack, right: UnitStack): UnitStack {
  const result = copyStack(left)
  for (const id of Object.keys(right).sort()) {
    if (right[id] > 0) result[id] = (result[id] ?? 0) + right[id]
  }
  return copyStack(result)
}

export function subtractStack(total: UnitStack, part: UnitStack): UnitStack {
  const result = copyStack(total)
  for (const id of Object.keys(part).sort()) {
    const left = (result[id] ?? 0) - part[id]
    if (left > 0) result[id] = left
    else delete result[id]
  }
  return result
}

export function scaleStack(stack: UnitStack, numerator: number, denominator: number): UnitStack {
  const total = stackTotal(stack)
  if (total === 0) return {}
  const target = Math.ceil((total * numerator) / denominator)
  const ids = Object.keys(stack).sort()
  const result: UnitStack = {}
  let remaining = target
  for (let index = 0; index < ids.length; index++) {
    const id = ids[index]
    const available = stack[id] > 0 ? stack[id] : 0
    const share = index === ids.length - 1
      ? remaining
      : Math.min(available, Math.floor((target * available) / total))
    const amount = Math.min(available, Math.max(0, share))
    if (amount > 0) result[id] = amount
    remaining -= amount
  }
  return result
}
