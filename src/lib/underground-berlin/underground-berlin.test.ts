import { describe, expect, it } from 'vitest'
import { COPY, LINE_COPY, UI, type Lang } from './copy'
import { gridFor } from './draw'
import { linePoints, neighbours, ringDots, stopAt } from './geometry'
import { COUNTS, LINES, RATES, ROUTES, STATIONS, stationIndex, textOn } from './network'
import stops from './stops.json'
import { LIVE, WALLS, inventedTrace } from './walls'

const LANGS: Lang[] = ['en', 'de']

/** Every { en, de } pair anywhere inside a value. */
function texts(value: unknown): Record<Lang, string>[] {
  if (!value || typeof value !== 'object') return []
  if ('en' in value && 'de' in value) return [value as Record<Lang, string>]
  return Object.values(value).flatMap(texts)
}

describe('stations', () => {
  it('have unique ids that work as addresses', () => {
    const ids = STATIONS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z-]*$/)
    expect(ids).not.toContain('map') // the address of the network map
  })

  it('all have words and a wall, and nothing is left over', () => {
    const ids = STATIONS.map((s) => s.id).sort()
    expect(Object.keys(COPY).sort()).toEqual(ids)
    expect(Object.keys(WALLS).sort()).toEqual(ids)
    expect(Object.keys(LIVE).sort()).toEqual(ids.filter((id) => COPY[id].live).sort())
  })

  it('say everything in both languages', () => {
    for (const text of [...texts(COPY), ...texts(LINE_COPY), ...texts(UI)]) {
      for (const lang of LANGS) expect(text[lang].trim(), JSON.stringify(text)).not.toBe('')
    }
  })

  it('name at least one source and one exit each', () => {
    for (const [id, copy] of Object.entries(COPY)) {
      expect(copy.sources.length, id).toBeGreaterThan(0)
      for (const { url } of [copy.exit, ...copy.sources]) expect(URL.canParse(url), url).toBe(true)
    }
  })
})

describe('what the pictures count', () => {
  it('matches the big numbers next to them', () => {
    expect(COPY.suedkreuz.figure.en).toBe('26,000')
    expect(COPY.suedkreuz.claim.en).toContain(String(COUNTS.volunteers))
    expect(COPY.oberbaumbruecke.figure).toEqual({ en: '4,039,157', de: '4.039.157' })
    expect(COPY['kottbusser-tor'].figure.en).toBe(String(COUNTS.squareCameras))
    for (const lang of LANGS) {
      expect(COPY['schoenhauser-allee'].wall[lang]).toContain(String(COUNTS.supermarketCameras))
      expect(COPY.hauptbahnhof.wall[lang]).toContain(String(COUNTS.screens))
      expect(COPY.yorckstrasse.wall[lang]).toContain(String(COUNTS.windows))
      expect(COPY.holzmarktstrasse.wall[lang]).toContain(String(COUNTS.hoursKept))
    }
  })

  it('runs at the pace that the captions state', () => {
    expect(RATES.secondsPerBike).toBeCloseTo(7.8, 1)
    expect(RATES.secondsPerPedestrian).toBeCloseTo(1.8, 1)
    expect(RATES.strangersPerVolunteer).toBe(83)
    expect(RATES.pointsPerDevice).toBe(327)
    // 281 screens, 9,203,018 contacts a week, 9.61 euros per thousand
    expect((COUNTS.weekPrice / 9_203_018) * 1000).toBeCloseTo(9.61, 2)
  })

  it('fills its grids without a gap at every size', () => {
    for (const [w, h] of [[360, 250], [390, 371], [820, 484], [1440, 450], [2560, 720]]) {
      for (const n of [COUNTS.supermarketCameras, COUNTS.windows]) {
        const [columns, rows] = gridFor(n, w, h, 1, true)
        expect(columns * rows).toBe(n)
      }
      const [columns, rows] = gridFor(COUNTS.screens, w, h, 0.62)
      expect(columns * rows).toBeGreaterThanOrEqual(COUNTS.screens)
      expect(columns * (rows - 1)).toBeLessThan(COUNTS.screens)
    }
  })

  it('draws one tile for every point of the invented trace', () => {
    for (const [columns, rows] of [[60, 42], [65, 62], [103, 61], [120, 38], [122, 34]]) {
      const trace = inventedTrace(columns, rows)
      expect(trace).toHaveLength(RATES.pointsPerDevice)
      expect(new Set(trace.map(String)).size).toBe(trace.length)
    }
  })
})

describe('the map', () => {
  it('runs every line through its own stations, in the order of the ride', () => {
    for (const { id } of LINES) {
      const onRoute = (ROUTES[id] ?? []).filter((p): p is string => typeof p === 'string')
      if (id === 'countback') expect(onRoute).toEqual([])
      else expect(onRoute).toEqual(STATIONS.filter((s) => s.line === id).map((s) => s.id))
    }
  })

  it('starts, passes and ends exactly at stations', () => {
    for (const [id, route] of Object.entries(ROUTES)) {
      const points = linePoints(id as keyof typeof ROUTES)
      expect(points[0].at).toEqual(STATIONS[stationIndex(route[0] as string)].schema)
      expect(points[points.length - 1].at).toEqual(STATIONS[stationIndex(route[route.length - 1] as string)].schema)
      for (const p of points) {
        expect(p.share).toBeGreaterThanOrEqual(0)
        expect(p.share).toBeLessThanOrEqual(1)
      }
    }
  })

  it('draws the ring as one dot per window', () => {
    expect(new Set(ringDots(COUNTS.windows).map(String)).size).toBe(COUNTS.windows)
  })

  it('places every station on a real stop, as the page says', () => {
    const flat = stops as number[]
    expect(flat.length % 3).toBe(0)
    const all = Array.from({ length: flat.length / 3 }, (_, i) => stopAt(flat, i))
    for (const s of STATIONS.filter((s) => s.id !== 'ber')) {
      const nearest = Math.min(...all.map(([lon, lat]) => Math.hypot((lon - s.geo[0]) * 67.7, (lat - s.geo[1]) * 111.2)))
      expect(nearest, s.id).toBeLessThan(0.15)
    }
  })

  it('joins three stops in a row, but not the first with the last', () => {
    // about 270 metres apart, west to east
    expect(neighbours([600, 500, 1, 608, 500, 1, 616, 500, 1])).toEqual([[0, 1], [1, 2]])
  })
})

it('puts readable text on every line colour', () => {
  const luminance = (hex: string) =>
    [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
      const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
      return sum + weight * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    }, 0)
  for (const { id, colour } of LINES) {
    const [a, b] = [luminance(colour), luminance(textOn(colour))].sort((x, y) => y - x)
    expect((a + 0.05) / (b + 0.05), id).toBeGreaterThanOrEqual(4.5)
  }
})
