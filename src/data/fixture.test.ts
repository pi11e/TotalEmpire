import test from 'node:test'
import assert from 'node:assert/strict'
import { M1_MAP } from './m1-map.ts'

test('fixture has 12 regions and 5 factions', () => {
  assert.equal(M1_MAP.regions.length, 12)
  assert.equal(M1_MAP.factions.length, 5)
  assert.equal(M1_MAP.units.length, 3)
})

test('land and sea adjacency are symmetric', () => {
  for (const region of M1_MAP.regions) {
    for (const neighbour of [...region.neighbors, ...region.seaNeighbors]) {
      const other = M1_MAP.regions.find((candidate) => candidate.id === neighbour)
      assert.ok(other, `${region.id} points to unknown region ${neighbour}`)
      const edges = [...other.neighbors, ...other.seaNeighbors]
      assert.ok(edges.includes(region.id), `${region.id} -> ${neighbour} is not symmetric`)
    }
  }
})

test('combined adjacency graph is connected', () => {
  const seen = new Set<string>([M1_MAP.regions[0].id])
  const queue = [M1_MAP.regions[0].id]
  while (queue.length > 0) {
    const current = queue.shift()
    const region = M1_MAP.regions.find((candidate) => candidate.id === current)
    if (!region) continue
    for (const neighbour of [...region.neighbors, ...region.seaNeighbors]) {
      if (!seen.has(neighbour)) {
        seen.add(neighbour)
        queue.push(neighbour)
      }
    }
  }
  assert.equal(seen.size, M1_MAP.regions.length)
})

test('each faction starts with one region and turn order matches definition order', () => {
  for (const faction of M1_MAP.factions) {
    assert.equal(faction.startingRegions.length, 1)
  }
  assert.deepEqual(
    M1_MAP.factions.map((faction) => faction.id),
    ['hanseatic', 'new_granada', 'zanzibar', 'siam', 'bohemia']
  )
  assert.equal(M1_MAP.factions.filter((faction) => faction.isPlayer).length, 1)
})
