import type { MapDef } from '../data/types.ts'
import { stackTotal } from '../sim/rules.ts'
import type { GameState, TurnEvent } from '../sim/types.ts'

const NS = 'http://www.w3.org/2000/svg'
type Point = [number, number]

const SHAPES: Record<string, Point[]> = {
  north_america: [[70, 170], [110, 125], [190, 105], [265, 125], [300, 175], [285, 225], [235, 265], [195, 300], [150, 275], [110, 230]],
  south_america: [[190, 335], [245, 320], [280, 360], [285, 415], [265, 475], [230, 545], [200, 510], [180, 440], [175, 380]],
  western_europe: [[505, 145], [550, 120], [600, 125], [635, 155], [625, 200], [575, 215], [525, 200], [500, 175]],
  eastern_europe: [[640, 135], [700, 125], [770, 130], [815, 160], [800, 210], [730, 230], [665, 215], [635, 180]],
  russia: [[705, 45], [800, 25], [930, 30], [1040, 40], [1090, 70], [1040, 108], [930, 118], [810, 112], [730, 95], [695, 65]],
  north_africa: [[495, 270], [550, 245], [620, 240], [690, 260], [715, 295], [680, 335], [580, 340], [510, 315]],
  sub_saharan_africa: [[545, 360], [620, 345], [690, 355], [715, 405], [685, 485], [625, 545], [565, 500], [540, 430]],
  middle_east: [[720, 255], [780, 245], [835, 265], [870, 305], [835, 345], [750, 340], [715, 305]],
  india: [[855, 280], [905, 265], [950, 290], [965, 340], [915, 385], [865, 350], [845, 315]],
  southeast_asia: [[970, 330], [1030, 320], [1080, 350], [1090, 400], [1035, 435], [980, 405], [965, 365]],
  east_asia: [[885, 145], [960, 130], [1055, 125], [1110, 165], [1095, 225], [1030, 270], [950, 265], [900, 215]],
  oceania: [[1000, 510], [1065, 495], [1125, 520], [1150, 565], [1105, 610], [1030, 600], [995, 555]]
}

const SEA_ROUTES: Record<string, Point[]> = {
  'north_america|western_europe': [[191, 200], [380, 160], [564, 167]],
  'east_asia|north_america': [[191, 200], [70, 430], [70, 650], [600, 670], [1165, 650], [1165, 300], [998, 191]],
  'south_america|western_europe': [[228, 409], [400, 430], [470, 280], [564, 167]],
  'north_africa|south_america': [[228, 409], [380, 430], [470, 380], [605, 294]],
  'north_africa|western_europe': [[564, 167], [500, 225], [605, 294]],
  'middle_east|sub_saharan_africa': [[623, 428], [730, 370], [787, 294]],
  'india|sub_saharan_africa': [[623, 428], [790, 470], [880, 400], [900, 318]],
  'india|oceania': [[900, 318], [960, 450], [1030, 520], [1069, 550]],
  'oceania|southeast_asia': [[1021, 372], [1120, 450], [1069, 550]],
  'east_asia|oceania': [[998, 191], [1150, 330], [1150, 480], [1069, 550]]
}

interface RegionNodes {
  group: SVGGElement
  polygon: SVGPolygonElement
  name: SVGTextElement
  detail: SVGTextElement
  dot: SVGCircleElement
  maxLabelWidth: number
  center: Point
}

export interface MapView {
  element: SVGSVGElement
  render(state: GameState, selectedId: string | null, moveEvents: TurnEvent[]): void
}

function element<K extends keyof SVGElementTagNameMap>(name: K): SVGElementTagNameMap[K] {
  return document.createElementNS(NS, name)
}

function centerOf(points: Point[]): Point {
  let x = 0
  let y = 0
  for (const point of points) {
    x += point[0]
    y += point[1]
  }
  return [x / points.length, y / points.length]
}

function fitText(node: SVGTextElement, maxWidth: number): void {
  node.removeAttribute('textLength')
  node.removeAttribute('lengthAdjust')
  const width = node.getComputedTextLength()
  if (width > maxWidth) {
    node.setAttribute('textLength', String(maxWidth))
    node.setAttribute('lengthAdjust', 'spacingAndGlyphs')
  }
}

export function createMapView(map: MapDef, onSelect: (id: string) => void): MapView {
  const svg = element('svg')
  svg.setAttribute('class', 'map')
  svg.setAttribute('viewBox', '0 0 1200 700')

  const defs = element('defs')
  for (const [id, color] of [['arrow-move', '#93c5fd'], ['arrow-attack', '#fbbf24']]) {
    const marker = element('marker')
    marker.setAttribute('id', id)
    marker.setAttribute('viewBox', '0 0 10 10')
    marker.setAttribute('refX', '9')
    marker.setAttribute('refY', '5')
    marker.setAttribute('markerWidth', '6')
    marker.setAttribute('markerHeight', '6')
    marker.setAttribute('orient', 'auto-start-reverse')
    const head = element('path')
    head.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z')
    head.setAttribute('fill', color)
    marker.appendChild(head)
    defs.appendChild(marker)
  }
  svg.appendChild(defs)

  const oceanLayer = element('g')
  const edgeLayer = element('g')
  const arrowLayer = element('g')
  const nodeLayer = element('g')
  svg.append(oceanLayer, edgeLayer, arrowLayer, nodeLayer)

  const ocean = element('rect')
  ocean.setAttribute('class', 'ocean')
  ocean.setAttribute('x', '0')
  ocean.setAttribute('y', '0')
  ocean.setAttribute('width', '1200')
  ocean.setAttribute('height', '700')
  oceanLayer.appendChild(ocean)
  for (let x = 100; x < 1200; x += 100) {
    const line = element('line')
    line.setAttribute('class', 'graticule')
    line.setAttribute('x1', String(x))
    line.setAttribute('y1', '0')
    line.setAttribute('x2', String(x))
    line.setAttribute('y2', '700')
    oceanLayer.appendChild(line)
  }
  for (let y = 100; y < 700; y += 100) {
    const line = element('line')
    line.setAttribute('class', 'graticule')
    line.setAttribute('x1', '0')
    line.setAttribute('y1', String(y))
    line.setAttribute('x2', '1200')
    line.setAttribute('y2', String(y))
    oceanLayer.appendChild(line)
  }
  const frame = element('rect')
  frame.setAttribute('class', 'ocean-frame')
  frame.setAttribute('x', '1')
  frame.setAttribute('y', '1')
  frame.setAttribute('width', '1198')
  frame.setAttribute('height', '698')
  oceanLayer.appendChild(frame)

  const drawn = new Set<string>()
  for (const region of map.regions) {
    for (const neighbourId of [...region.neighbors, ...region.seaNeighbors]) {
      const key = [region.id, neighbourId].sort().join('|')
      if (drawn.has(key)) continue
      drawn.add(key)
      const neighbour = map.regions.find((candidate) => candidate.id === neighbourId)
      const from = SHAPES[region.id]
      const to = SHAPES[neighbourId]
      if (!neighbour || !from || !to) continue
      const source = centerOf(from)
      const target = centerOf(to)
      const isSea = region.seaNeighbors.includes(neighbourId) || neighbour.seaNeighbors.includes(region.id)
      if (isSea && SEA_ROUTES[key]) {
        const path = element('path')
        path.setAttribute('class', 'edge sea')
        path.setAttribute('d', `M ${SEA_ROUTES[key].map((point) => point.join(' ')).join(' L ')}`)
        edgeLayer.appendChild(path)
      } else {
        const line = element('line')
        line.setAttribute('x1', String(source[0]))
        line.setAttribute('y1', String(source[1]))
        line.setAttribute('x2', String(target[0]))
        line.setAttribute('y2', String(target[1]))
        line.setAttribute('class', 'edge')
        edgeLayer.appendChild(line)
      }
    }
  }

  const nodes = new Map<string, RegionNodes>()
  for (const region of map.regions) {
    const points = SHAPES[region.id]
    if (!points) continue
    const center = centerOf(points)
    const xs = points.map((point) => point[0])
    const maxLabelWidth = Math.max(...xs) - Math.min(...xs) - 18

    const group = element('g')
    group.setAttribute('class', 'region')
    const polygon = element('polygon')
    polygon.setAttribute('points', points.map((point) => point.join(',')).join(' '))
    const dot = element('circle')
    dot.setAttribute('class', 'owner-dot')
    dot.setAttribute('cx', String(center[0]))
    dot.setAttribute('cy', String(center[1] - 30))
    dot.setAttribute('r', '5')
    const name = element('text')
    name.setAttribute('class', 'region-name')
    name.setAttribute('x', String(center[0]))
    name.setAttribute('y', String(center[1] - 8))
    name.textContent = region.name
    const detail = element('text')
    detail.setAttribute('class', 'region-detail')
    detail.setAttribute('x', String(center[0]))
    detail.setAttribute('y', String(center[1] + 12))
    const title = element('title')
    title.textContent = region.name

    group.append(polygon, dot, name, detail, title)
    group.addEventListener('click', () => onSelect(region.id))
    nodeLayer.appendChild(group)
    nodes.set(region.id, { group, polygon, name, detail, dot, maxLabelWidth, center })
  }

  const view = { x: 0, y: 0, w: 1200, h: 700 }
  const applyView = () => svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`)

  const clientToView = (clientX: number, clientY: number) => {
    const bounds = svg.getBoundingClientRect()
    return {
      x: view.x + ((clientX - bounds.left) / bounds.width) * view.w,
      y: view.y + ((clientY - bounds.top) / bounds.height) * view.h
    }
  }

  svg.addEventListener('wheel', (event) => {
    event.preventDefault()
    const anchor = clientToView(event.clientX, event.clientY)
    const factor = event.deltaY > 0 ? 1.12 : 0.89
    const width = Math.min(2400, Math.max(300, view.w * factor))
    const height = width * (700 / 1200)
    view.x = anchor.x - (anchor.x - view.x) * (width / view.w)
    view.y = anchor.y - (anchor.y - view.y) * (height / view.h)
    view.w = width
    view.h = height
    applyView()
  }, { passive: false })

  let dragging = false
  let moved = false
  let start = { x: 0, y: 0, vx: 0, vy: 0 }
  svg.addEventListener('pointerdown', (event) => {
    dragging = true
    moved = false
    start = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y }
    svg.classList.add('dragging')
  })
  window.addEventListener('pointermove', (event) => {
    if (!dragging) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!moved && Math.abs(dx) + Math.abs(dy) < 4) return
    moved = true
    const bounds = svg.getBoundingClientRect()
    view.x = start.vx - (dx / bounds.width) * view.w
    view.y = start.vy - (dy / bounds.height) * view.h
    applyView()
  })
  window.addEventListener('pointerup', () => {
    dragging = false
    svg.classList.remove('dragging')
  })
  svg.addEventListener('click', (event) => {
    if (!moved) return
    event.stopImmediatePropagation()
    event.preventDefault()
    moved = false
  }, true)

  return {
    element: svg,
    render(state, selectedId, moveEvents) {
      arrowLayer.replaceChildren()
      for (const event of moveEvents) {
        if (event.kind !== 'MOVE' && event.kind !== 'COMBAT') continue
        const from = SHAPES[String(event.data.from)]
        const to = SHAPES[String(event.data.region ?? event.data.to)]
        if (!from || !to) continue
        const source = centerOf(from)
        const target = centerOf(to)
        const middleX = (source[0] + target[0]) / 2
        const middleY = (source[1] + target[1]) / 2 - 45
        const path = element('path')
        path.setAttribute('class', event.kind === 'COMBAT' ? 'move-arrow attack' : 'move-arrow')
        path.setAttribute('d', `M ${source[0]} ${source[1]} Q ${middleX} ${middleY} ${target[0]} ${target[1]}`)
        path.setAttribute('marker-end', `url(#${event.kind === 'COMBAT' ? 'arrow-attack' : 'arrow-move'})`)
        arrowLayer.appendChild(path)
      }
      for (const region of map.regions) {
        const node = nodes.get(region.id)
        if (!node) continue
        const current = state.regions[region.id]
        const owner = current.owner ? map.factions.find((faction) => faction.id === current.owner) : undefined
        node.polygon.setAttribute('fill', owner ? owner.color : '#334155')
        node.dot.setAttribute('fill', owner ? owner.color : 'transparent')
        node.group.setAttribute('class', selectedId === region.id ? 'region selected' : 'region')
        node.detail.textContent = `${stackTotal(current.units)} units`
        fitText(node.name, node.maxLabelWidth)
        fitText(node.detail, node.maxLabelWidth)
      }
    }
  }
}
