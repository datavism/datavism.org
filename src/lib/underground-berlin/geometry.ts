// Pure geometry of the map: rounded lines that can morph between the schematic
// map and the city, the dotted ring, and the web of neighbouring stops.
import { RING, ROUTES, STATIONS, stationIndex, type LineId, type Point } from './network'

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const between = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

export interface LinePoint {
  /** position on the schematic map */
  at: Point
  /** In the city view the point lies on the straight run between these two stations … */
  from: number
  to: number
  /** … at this share of the way. */
  share: number
}

/** Radius of the bends, in units of the schematic map. */
const BEND = 60

export function linePoints(id: LineId): LinePoint[] {
  const route = ROUTES[id] ?? []
  const nodes = route.map((p) => {
    if (typeof p !== 'string') return { at: p, station: -1 }
    const station = stationIndex(p)
    return { at: STATIONS[station].schema, station }
  })
  const points: { at: Point; station: number }[] = []
  nodes.forEach((node, i) => {
    if (node.station >= 0 || i === 0 || i === nodes.length - 1) {
      points.push(node)
      return
    }
    const towards = (other: Point) => {
      const d = distance(other, node.at)
      return between(node.at, other, Math.min(BEND, d * 0.45) / d)
    }
    const a = towards(nodes[i - 1].at)
    const b = towards(nodes[i + 1].at)
    for (let step = 0; step <= 8; step++) {
      const u = step / 8
      points.push({ at: between(between(a, node.at, u), between(node.at, b, u), u), station: -1 })
    }
  })
  const run = [0]
  for (let i = 1; i < points.length; i++) run.push(run[i - 1] + distance(points[i].at, points[i - 1].at))
  const result: LinePoint[] = []
  let start = 0
  for (let i = 1; i < points.length; i++) {
    if (points[i].station < 0) continue
    for (let j = start ? start + 1 : 0; j <= i; j++) {
      result.push({
        at: points[j].at,
        from: points[start].station,
        to: points[i].station,
        share: (run[j] - run[start]) / (run[i] - run[start]),
      })
    }
    start = i
  }
  return result
}

/** n dots at equal distances along the closed ring. */
export function ringDots(n: number): Point[] {
  const corners = [...RING, RING[0]]
  const run = [0]
  for (let i = 1; i < corners.length; i++) run.push(run[i - 1] + distance(corners[i], corners[i - 1]))
  const total = run[run.length - 1]
  return Array.from({ length: n }, (_, k) => {
    const d = (k / n) * total
    let i = 1
    while (run[i] < d) i++
    return between(corners[i - 1], corners[i], (d - run[i - 1]) / (run[i] - run[i - 1]))
  })
}

/** Kilometres east and south, on a flat approximation that is good enough for one city. */
export const toKm = ([lon, lat]: Point): Point => [lon * 67.7, -lat * 111.2]

/** stops.json is a flat list of x, y, size. This undoes its packing. */
export const stopAt = (stops: number[], i: number): Point => [stops[i * 3] / 2000 + 13.08, 52.68 - stops[i * 3 + 1] / 3000]

/**
 * Pairs of neighbouring stops: joined when no third stop is closer to both
 * (a relative neighbourhood graph). It looks like a street map, but it is none.
 */
export function neighbours(stops: number[]): [number, number][] {
  const REACH = 1.2 // km
  const n = stops.length / 3
  const at = Array.from({ length: n }, (_, i) => toKm(stopAt(stops, i)))
  const cellOf = (p: Point): Point => [Math.floor(p[0] / REACH), Math.floor(p[1] / REACH)]
  const cells = new Map<string, number[]>()
  at.forEach((p, i) => {
    const key = cellOf(p).join()
    const cell = cells.get(key)
    if (cell) cell.push(i)
    else cells.set(key, [i])
  })
  const pairs: [number, number][] = []
  at.forEach((p, i) => {
    const [cx, cy] = cellOf(p)
    const near: { d: number; j: number }[] = []
    for (let u = -1; u <= 1; u++) {
      for (let v = -1; v <= 1; v++) {
        for (const j of cells.get([cx + u, cy + v].join()) ?? []) if (j !== i) near.push({ d: distance(p, at[j]), j })
      }
    }
    near.sort((a, b) => a.d - b.d)
    near.slice(0, 15).forEach(({ d, j }, rank) => {
      if (j < i || d < 0.02) return
      if (near.slice(0, rank).some(({ j: k }) => distance(at[j], at[k]) < d)) return
      pairs.push([i, j])
    })
  })
  return pairs
}
