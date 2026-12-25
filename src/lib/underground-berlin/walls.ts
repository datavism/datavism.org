// The moving mosaics, one per station. `tiles` paints into a grid in which one
// pixel is one wall tile; the platform scales it up and lays the grout over it.
// `detail` paints on top at full resolution. Whatever a caption counts ("exactly
// 400 eyes") is counted out here from COUNTS and RATES, not approximated.
import { COUNTS, RATES, type Point } from './network'
import {
  TAU, INK, blink, box, clamp, css, drawEye, drawFigure, fillTiles, gridFor, hash, mix, mod, noise, rgb,
  type Ctx, type Rgb,
} from './draw'

export interface Look {
  x: number
  y: number
  /** true while the visitor's pointer or finger is on the wall */
  active: boolean
}
/** Scratch space for one wall. It is emptied when the station or the size changes. */
export type Memory = Record<string, any>
export interface Mark {
  x: number
  y: number
  shown: boolean
}
export interface Wall {
  /** Tile size relative to the standard one. */
  grain?: number
  tiles?(g: Ctx, cols: number, rows: number, t: number, look: Look, m: Memory): void
  detail?(c: Ctx, w: number, h: number, t: number, look: Look, m: Memory): void
  /** Four small labels, positions as shares of the wall. */
  marks?(m: Memory): Mark[]
}

const isNarrow = (cols: number) => cols < 90

/** Four fingertips and a scan line. */
const ber: Wall = {
  tiles(g, cols, rows, t, look) {
    const nx = isNarrow(cols) ? 2 : 4
    const ny = isNarrow(cols) ? 2 : 1
    const fw = cols / nx
    const fh = rows / ny
    const base = rgb('#8C2233')
    const deep = rgb('#5E1220')
    const dull = rgb('#C4606B')
    const bright = rgb('#FFE9D2')
    const beam = rgb('#9CF5D8')
    const pass = (t * 0.15 + 0.1) % 1.35
    const scan = (look.active ? look.x / cols : pass) * cols
    const fade = look.active ? 0 : clamp(pass - 1.2, 0, 0.15) / 0.15
    fillTiles(g, cols, rows, (x, y) => {
      const i = Math.min(nx - 1, Math.floor(x / fw))
      const j = Math.min(ny - 1, Math.floor(y / fh))
      const n = i + j * nx
      const px = x + 0.5 - (i + 0.5) * fw
      const py = y + 0.5 - (j + 0.52) * fh
      const u = px / (fw * 0.4)
      const v = py / (fh * 0.47)
      const edge = v < 0 ? u * u + v * v : Math.abs(u) ** 2.6 + Math.abs(v) ** 5
      const light = clamp(1 - Math.abs(x - scan) / 1.6, 0, 1)
      if (edge > 1) return mix(mix(base, deep, 0.25 + 0.3 * noise(x / 9, y / 9)), beam, light * 0.8)
      const warp = noise(px * 0.13 + n * 9, py * 0.13) * 5
      const d = Math.hypot(px * 1.1, py * 0.72 + fh * 0.05) + warp
      const twist = Math.atan2(py, px) * [1, 0, -1, 2][n]
      const ridge = clamp(0.5 + 1.4 * Math.sin((d * TAU) / 3.7 + twist + n * 2), 0, 1)
      const taken = x < scan ? 1 - fade : 0
      return mix(mix(deep, mix(dull, bright, taken), ridge), beam, light)
    })
  },
}

/** A crowd in which only the volunteers are white. */
const suedkreuz: Wall = {
  tiles(g, cols, rows, t, _look, m) {
    const group = RATES.strangersPerVolunteer + 1
    m.people ??= Array.from({ length: group * 2 }, (_, i) => ({
      x: hash(i, 1),
      // Volunteers walk through the middle, where you can find them.
      y: i % group === Math.floor(group / 2) ? rows * (0.35 + 0.3 * hash(i, 2)) : 2 + hash(i, 2) * (rows - 6),
      v: (hash(i, 4) < 0.72 ? 1 : -1) * (2.5 + hash(i, 5) * 4.5),
      volunteer: i % group === Math.floor(group / 2),
      shade: hash(i, 6),
    })).sort((a, b) => a.y - b.y)
    fillTiles(g, cols, rows, (x, y) =>
      mix(rgb('#D79A12'), rgb('#F2BE3A'), 0.55 * noise(x / 14, y / 5) + (y % 9 === 0 ? 0.25 : 0)))
    const at = (p: { x: number; y: number; v: number }): Point => [
      Math.floor(mod(p.x * (cols + 8) + p.v * t, cols + 8) - 4),
      Math.floor(p.y),
    ]
    for (const p of m.people) {
      const [x, y] = at(p)
      box(g, p.volunteer ? '#FFFFFF' : css(mix(rgb('#2A1D08'), rgb('#6B4A12'), p.shade)), x, y + 1, 2, 3)
      box(g, p.volunteer ? '#FFFFFF' : css(mix(rgb('#4A3410'), rgb('#8A6420'), p.shade)), x + (p.v > 0 ? 1 : 0), y, 1, 1)
    }
    // Three cameras, three frames that keep jumping to someone else.
    for (let i = 0; i < 3; i++) {
      const [x, y] = at(m.people[Math.floor(hash(Math.floor(t / 1.1 + i * 0.33), i + 20) * m.people.length)])
      g.strokeStyle = '#D11F1F'
      g.lineWidth = 1
      g.strokeRect(x - 1.5, y - 1.5, 5, 7)
    }
  },
}

/** One huge iris. */
const alexanderplatz: Wall = {
  tiles(g, cols, rows, t, look, m) {
    const toX = clamp((look.x - cols / 2) / cols, -0.5, 0.5) * rows * 0.42
    const toY = clamp((look.y - rows / 2) / rows, -0.5, 0.5) * rows * 0.16
    m.x = (m.x ?? toX) + (toX - (m.x ?? toX)) * 0.1
    m.y = (m.y ?? toY) + (toY - (m.y ?? toY)) * 0.1
    const width = Math.min(cols * 0.49, rows * 1.45)
    const phase = (t + 1.5) % 5.4
    const open = phase < 0.3 ? Math.abs(1 - phase / 0.15) : 1
    const height = Math.min(rows * 0.5, width * 0.62) * open
    const iris = Math.min(rows * 0.4, width * 0.5)
    const pupil = iris * (0.34 + 0.05 * Math.sin(t * 0.8))
    const skin = rgb('#0C6C72')
    const fold = rgb('#0A5358')
    const white = rgb('#EDF6F3')
    const shade = rgb('#B9D3D0')
    const rim = rgb('#0B2C33')
    const teal = rgb('#0FA39A')
    const deep = rgb('#073F55')
    const gold = rgb('#F2A93B')
    fillTiles(g, cols, rows, (x, y) => {
      const dx = x + 0.5 - cols / 2
      const dy = y + 0.5 - rows / 2
      const q = 1 - (dx / width) ** 2
      const lid = q > 0 ? height * q ** 0.8 : -1
      const beyond = Math.abs(dy) - lid
      if (beyond > 0) {
        if (beyond < 1.6 && q > 0) return rim
        return mix(skin, fold, 0.8 * clamp(0.5 + 0.5 * Math.sin(beyond * 1.05), 0, 1) * clamp(1 - beyond / 14, 0.2, 1))
      }
      const ix = dx - m.x
      const iy = dy - m.y
      const r = Math.hypot(ix, iy)
      if (Math.abs(ix - iris * 0.3) < iris * 0.1 && Math.abs(iy + iris * 0.36) < iris * 0.1) return [255, 255, 255]
      if (r < pupil) return [8, 14, 18]
      if (r > iris) return mix(white, shade, clamp((Math.abs(dx) / width) ** 2 + (dy < -lid * 0.55 ? 0.35 : 0), 0, 1))
      const angle = Math.atan2(iy, ix)
      const k = (r - pupil) / (iris - pupil)
      const fibre = hash(Math.round((angle + 4) * 22), 3)
      const flecks = clamp(noise((angle + Math.PI) * 7 + 40, r * 0.22) * 1.25 * (0.6 + fibre * 0.7), 0, 1)
      return mix(mix(mix(deep, teal, flecks), gold, clamp(1 - k * 2.1, 0, 1) * (0.45 + 0.55 * fibre)), rim, clamp(k * 6 - 5, 0, 1))
    })
  },
}

/** One tile, one eye, for each camera in the supermarket. */
const schoenhauserAllee: Wall = {
  detail(c, w, h, t, look) {
    c.fillStyle = '#CFC4A8'
    c.fillRect(0, 0, w, h)
    const n = COUNTS.supermarketCameras
    const [nx, ny] = gridFor(n, w, h, 1, true)
    const cw = w / nx
    const ch = h / ny
    const r = Math.min(cw, ch) * 0.4
    for (let i = 0; i < n; i++) {
      const x = i % nx
      const y = Math.floor(i / nx)
      const light = 234 + hash(i, 9) * 16
      c.fillStyle = css([light, light - 5, light - 20])
      c.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 2)
      drawEye(c, (x + 0.5) * cw, (y + 0.5) * ch, r, look.x, look.y, {
        open: blink(t, i), iris: '#1C56D6', rimWidth: Math.max(1.2, r * 0.13), lid: '#B7AA88', pupil: 0.46,
      })
    }
  },
}

/** The bridge, and a cyclist at the average pace of the year. */
const oberbaumbruecke: Wall = {
  tiles(g, cols, rows, t) {
    const road = Math.round(rows * 0.74)
    const water = Math.round(rows * 0.86)
    const rail = Math.round(rows * 0.42)
    const mid = cols / 2
    const brick = '#A9452B'
    const dark = '#6E2413'
    const light = '#D0714F'
    fillTiles(g, cols, rows, (x, y) =>
      y >= water
        ? mix(rgb('#1E5E78'), rgb('#A5D3D6'), noise(x / 5 + t * 0.5, y * 1.7 - t * 0.35) ** 3 * 1.5)
        : mix(rgb('#8FC0D0'), rgb('#F4DDBE'), y / water + 0.12 * noise(x / 12 + t * 0.08, y / 3)))
    // viaduct with its arcade
    const arch = Math.max(6, Math.round(cols / 15))
    box(g, dark, 0, rail + 3, cols, road - rail - 3)
    for (let x = (mid % arch) - arch; x < cols; x += arch) {
      g.fillStyle = '#E8B48E'
      g.beginPath()
      g.arc(x + arch / 2, rail + 3 + arch * 0.55, arch * 0.34, Math.PI, TAU)
      g.lineTo(x + arch * 0.84, road)
      g.lineTo(x + arch * 0.16, road)
      g.fill()
    }
    box(g, brick, 0, rail, cols, 3)
    box(g, light, 0, rail, cols, 1)
    box(g, '#3B3F42', 0, road, cols, 2)
    box(g, brick, 0, road + 2, cols, water - road - 2)
    // arches over the water
    const span = Math.max(16, Math.round(cols / 5))
    for (let x = mid - span * 4; x < cols + span; x += span) {
      g.fillStyle = '#1E5E78'
      g.beginPath()
      g.ellipse(x + span / 2, water + 1, span * 0.38, water - road - 2.5, 0, Math.PI, TAU)
      g.fill()
    }
    // the two towers
    const tw = Math.max(5, Math.round(rows * 0.15))
    const top = Math.round(rows * 0.22)
    for (const side of [-1, 1]) {
      const x = Math.round(mid + side * Math.round(rows * 0.27) - tw / 2)
      box(g, brick, x, top, tw, road - top)
      box(g, light, x, top, 1, road - top)
      box(g, dark, x - 1, top, tw + 2, 1)
      g.fillStyle = dark
      g.beginPath()
      g.moveTo(x - 1, top)
      g.lineTo(x + tw / 2, rows * 0.03)
      g.lineTo(x + tw + 1, top)
      g.fill()
      for (let y = top + 3; y < rail - 1; y += 4) box(g, '#F6D98B', x + (tw >> 1), y, 1, 2)
    }
    // the loop in the road lights up when the bike is above it
    const k = (t % RATES.secondsPerBike) / RATES.secondsPerBike
    const x = k * cols
    const flash = clamp(1 - Math.abs(k - 0.5) * 14, 0, 1)
    const q = Math.max(3, rows * 0.075)
    box(g, css(mix(rgb('#7D7A5A'), rgb('#FFE94A'), flash)), mid - 3, road, 7, 1)
    g.lineWidth = 1.1
    g.strokeStyle = INK
    for (const d of [-1.35, 1.35]) {
      g.beginPath()
      g.arc(x + d * q, road - q, q, 0, TAU)
      g.stroke()
    }
    g.strokeStyle = '#E8F04A'
    g.lineWidth = 1.2
    g.beginPath()
    g.moveTo(x - 1.35 * q, road - q)
    g.lineTo(x - 0.4 * q, road - 2.2 * q)
    g.lineTo(x + q, road - 2.2 * q)
    g.lineTo(x + 1.35 * q, road - q)
    g.stroke()
    g.strokeStyle = '#fff'
    g.lineWidth = 1.7
    g.beginPath()
    g.moveTo(x + Math.sin(t * 6) * q * 0.35, road - 0.8 * q)
    g.lineTo(x + 0.3 * q, road - 1.9 * q)
    g.lineTo(x - 0.4 * q, road - 2.7 * q)
    g.lineTo(x + 0.2 * q, road - 4 * q)
    g.lineTo(x + q, road - 2.6 * q)
    g.stroke()
    g.fillStyle = '#E23D28'
    g.beginPath()
    g.arc(x + 0.45 * q, road - 4.7 * q, q * 0.55, 0, TAU)
    g.fill()
  },
}

/** Stick figures under a row of eyes. Every few seconds one of them is framed. */
const kottbusserTor: Wall = {
  grain: 0.68,
  tiles(g, cols, rows, t, _look, m) {
    const ground = rows * 0.92
    fillTiles(g, cols, rows, (x, y) =>
      y > rows * 0.9
        ? rgb('#14285F')
        : mix(rgb('#22418F'), rgb('#3E63BC'), 0.5 * noise(x / 16, y / 8) + (0.35 * y) / rows))
    for (let i = 0; i < 9; i++) {
      const w = cols / 9
      const h = rows * (0.3 + 0.28 * hash(i, 30))
      const top = rows * 0.9 - h
      box(g, '#1B3577', i * w, top, w + 1, h)
      for (let y = top + 2; y < rows * 0.84; y += 4) {
        for (let x = i * w + 2; x < i * w + w - 2; x += 4) if (hash(x, y) < 0.4) box(g, '#4F74CC', x, y, 2, 2)
      }
    }
    const n = cols < 120 ? 4 : 8
    const round = Math.floor(t / 8)
    const alarm = t % 8 > 3.6
    const people = Array.from({ length: n }, (_, i) => {
      const v = (i % 2 ? -1 : 1) * (3.4 + hash(i, 31) * 2.6)
      return { i, v, x: mod(((i + 0.5) / n) * (cols + 24) + v * t, cols + 24) - 12, h: rows * 0.56 * (0.88 + 0.2 * hash(i, 32)) }
    })
    if (alarm && m.round !== round) {
      const fromMiddle = (p: { x: number; v: number }) => Math.abs(p.x + p.v * 2 - cols / 2)
      m.round = round
      m.who = people.reduce((a, b) => (fromMiddle(b) < fromMiddle(a) ? b : a)).i
    }
    for (const p of people) {
      const flagged = alarm && p.i === m.who
      drawFigure(g, p.x, ground, p.h, t * 5 + p.i * 2, flagged ? '#FFE94A' : '#FFFFFF', 1.25, flagged)
    }
    m.target = null
    if (alarm) {
      const p = people[m.who]
      m.target = [p.x / cols, 0.6]
      if (t % 8 > 4.4) {
        g.strokeStyle = '#FF4B3A'
        g.lineWidth = 1.6
        g.strokeRect(Math.round(p.x - p.h * 0.34), Math.round(ground - p.h * 1.13), Math.round(p.h * 0.68), Math.round(p.h * 1.17))
      }
    }
  },
  detail(c, w, h, t, look, m) {
    const target = look.active || !m.target ? look : { x: m.target[0] * w, y: m.target[1] * h }
    const sites = COUNTS.squareSites
    const eyes = COUNTS.squareCameras / sites
    const twoRows = w < 600
    const width = w - (twoRows ? 116 : 130) // keeps clear of the pause button
    const firstRow = twoRows ? Math.floor(sites / 2) : sites
    const r = Math.min(twoRows ? width / 35 : w / 66, 15)
    for (let i = 0; i < sites; i++) {
      const second = i >= firstRow
      const perRow = second ? sites - firstRow : firstRow
      const x = (((second ? i - firstRow : i) + 0.5) / perRow) * width
      const y = r * 1.7 + (second ? r * 2.7 : 0)
      for (let e = 0; e < eyes; e++) {
        drawEye(c, x + (e * 2 - 1) * r * 1.06, y, r, target.x, target.y, { open: blink(t, i), lid: '#1C56D6', rimWidth: r * 0.16 })
      }
    }
  },
}

/** A laser curtain, and one walker through it for each person counted. */
const tauentzienstrasse: Wall = {
  tiles(g, cols, rows, t) {
    const mid = cols / 2
    const ground = Math.round(rows * 0.9)
    const beat = RATES.secondsPerPedestrian
    fillTiles(g, cols, rows, (x, y) =>
      y >= ground ? rgb('#8E4A5E') : mix(rgb('#E3AFBE'), rgb('#F6D9E0'), 0.7 * noise(x / 11, y / 9)))
    for (let x = 3, i = 0; x < cols; x += 17, i++) {
      box(g, '#F9EBDD', x, rows * 0.3, 13, ground - rows * 0.3)
      box(g, ['#D9698A', '#4E8F8C', '#E0A33A', '#7A5AA8'][i % 4], x, rows * 0.24, 13, rows * 0.06)
    }
    // Walker k crosses the middle at t = k · beat, so the count is always floor(t / beat).
    const speed = isNarrow(cols) ? 7 : 9
    const around = Math.ceil((mid + 10) / speed / beat)
    const now = Math.floor(t / beat)
    for (let k = now - around; k <= now + around; k++) {
      const dir = hash(k, 41) < 0.5 ? 1 : -1
      const x = mid + dir * (t - k * beat) * speed
      if (x < -10 || x > cols + 10) continue
      const h = rows * (0.5 + 0.16 * hash(k, 42))
      const near = clamp(1 - Math.abs(x - mid) / 4, 0, 1)
      const coat = ['#2B2230', '#5B2740', '#1F3B4D', '#3E3A2C'][Math.floor(hash(k, 43) * 4)]
      const colour = css(mix(rgb(coat), rgb('#D61828'), near))
      drawFigure(g, x, ground, h, t * 6.4 + k * 1.7, colour, h * 0.105)
      g.lineWidth = h * 0.19
      g.beginPath()
      g.moveTo(x, ground - h * 0.5)
      g.lineTo(x, ground - h * 0.74)
      g.stroke()
      if (hash(k, 44) < 0.4) box(g, colour, x - (dir > 0 ? h * 0.2 : -h * 0.06), ground - h * 0.42, h * 0.16, h * 0.16)
    }
    const gap = Math.min(t % beat, beat - (t % beat))
    const flash = clamp(1 - gap / 0.22, 0, 1)
    for (let i = -3; i <= 3; i++) {
      g.strokeStyle = `rgba(222,16,34,${0.5 + 0.5 * flash})`
      g.lineWidth = 1
      g.beginPath()
      g.moveTo(mid, 3)
      g.lineTo(mid + i * rows * 0.06, ground)
      g.stroke()
    }
    box(g, INK, mid - 2, 0, 5, 3)
    box(g, '#FF3B3B', mid, 1, 1, 1)
    // Under 90 centimetres: walks through and is not counted.
    const x = ((t * 11 + cols * 0.2) % (cols * 2.2)) - 8
    const leg = Math.sin(t * 13) * 1.4
    const d = rows * 0.1
    const fur = '#7A4A20'
    box(g, fur, x, ground - d * 1.5, d * 2, d * 0.8)
    box(g, fur, x + d * 1.7, ground - d * 2, d * 0.8, d * 0.8)
    box(g, fur, x + leg, ground - d * 0.8, 1, d * 0.8)
    box(g, fur, x + d * 1.7 - leg, ground - d * 0.8, 1, d * 0.8)
    box(g, fur, x - 1, ground - d * 1.9, 1, 2)
  },
}

const ADS = [
  ['#E23D28', '#FFE3D3', '#FFC22E'],
  ['#F0A400', '#7A1F3D', '#FFF3D1'],
  ['#1C56D6', '#BFE3FF', '#FFFFFF'],
  ['#00A88F', '#F7FFE6', '#0B3D4B'],
  ['#F6B6C8', '#C2185B', '#FFFFFF'],
  ['#F4F4EE', '#14181B', '#E23D28'],
  ['#7B3FA0', '#FFD23F', '#F7E8FF'],
]

/** The package of station screens, one by one, with a new spot every ten seconds. */
const hauptbahnhof: Wall = {
  tiles(g, cols, rows) {
    fillTiles(g, cols, rows, (x, y) => mix(rgb('#262B33'), rgb('#3A424E'), 0.7 * noise(x / 9, y / 6)))
  },
  detail(c, w, h, t, look) {
    const n = COUNTS.screens
    const [nx, ny] = gridFor(n, w, h, 0.62)
    const cw = w / nx
    const ch = h / ny
    const sw = Math.min(cw * 0.82, ch * 0.82 * 0.6)
    const sh = sw / 0.6
    const lastRow = n - (ny - 1) * nx
    const spot = (row: number, col: number, number: number, x: number, y: number) => {
      const block = Math.floor(col / 5)
      const [ground, first, second] = ADS[Math.floor(hash(number * 31 + 5, row * 3 + block) * ADS.length)]
      const layout = Math.floor(hash(number, block + row) * 4)
      c.fillStyle = ground
      c.fillRect(x, y, sw, sh + 1)
      c.fillStyle = first
      if (layout === 0) {
        c.beginPath()
        c.arc(x + sw / 2, y + sh * 0.4, sw * 0.33, 0, TAU)
        c.fill()
        c.fillStyle = second
        c.fillRect(x + sw * 0.15, y + sh * 0.78, sw * 0.7, sh * 0.07)
      } else if (layout === 1) {
        c.beginPath()
        c.moveTo(x, y + sh)
        c.lineTo(x + sw, y + sh * 0.3)
        c.lineTo(x + sw, y + sh)
        c.fill()
        c.fillStyle = second
        c.fillRect(x + sw * 0.15, y + sh * 0.13, sw * 0.5, sh * 0.1)
      } else if (layout === 2) {
        for (let k = 0; k < 4; k++) c.fillRect(x + sw * 0.15, y + sh * (0.14 + k * 0.13), sw * (0.7 - k * 0.13), sh * 0.07)
        c.fillStyle = second
        c.fillRect(x + sw * 0.15, y + sh * 0.72, sw * 0.7, sh * 0.16)
      } else {
        drawEye(c, x + sw / 2, y + sh * 0.45, sw * 0.34, look.x, look.y, { iris: ground, rim: first, rimWidth: sw * 0.05, white: second })
      }
    }
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / nx)
      const col = i % nx
      const x = (row === ny - 1 ? ((nx - lastRow) / 2) * cw : 0) + col * cw + (cw - sw) / 2
      const y = row * ch + (ch - sh) / 2
      const clock = t + 6 - (col + row) * 0.045
      const number = Math.floor(clock / 10)
      const slide = clamp(mod(clock, 10) / 0.5, 0, 1)
      c.save()
      c.beginPath()
      c.rect(x, y, sw, sh)
      c.clip()
      if (slide < 1) spot(row, col, number - 1, x, y - sh * slide)
      spot(row, col, number, x, y + sh * (1 - slide))
      c.restore()
      const near = clamp(1 - Math.hypot(x + sw / 2 - look.x, y + sh / 2 - look.y) / (h * 0.3), 0, 1)
      if (near > 0) {
        c.strokeStyle = `rgba(255,255,255,${near})`
        c.lineWidth = 2
        c.strokeRect(x, y, sw, sh)
      }
    }
  },
}

/** Home, work, a doctor, a Friday night: an invented life, one tile per location point. */
const PLACES: Point[] = [[0.16, 0.7], [0.55, 0.3], [0.84, 0.62], [0.36, 0.16]]
export function inventedTrace(cols: number, rows: number): Point[] {
  const taken = new Set<number>()
  const points: Point[] = []
  // Next free tile around (x, y), so that every point stays visible.
  const put = (px: number, py: number) => {
    const x = Math.round(px)
    const y = Math.round(py)
    for (let r = 0; r < 14; r++) {
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue
          const a = x + i
          const b = y + j
          if (a < 1 || b < 1 || a >= cols - 1 || b >= rows - 1 || taken.has(a + b * cols)) continue
          taken.add(a + b * cols)
          points.push([a, b])
          return
        }
      }
    }
  }
  const at = PLACES.map(([x, y]): Point => [x * cols, y * rows])
  const stay = (i: number, n: number) => {
    for (let k = 0; k < n; k++) put(at[i][0] + (hash(k, i + 50) - 0.5) * 3, at[i][1] + (hash(k, i + 60) - 0.5) * 3)
  }
  const go = (from: number, to: number, n: number) => {
    const [x, y] = at[from]
    const [u, v] = at[to]
    const across = Math.abs(u - x)
    const total = across + Math.abs(v - y)
    for (let k = 1; k <= n; k++) {
      const s = (k / (n + 1)) * total
      if (s < across) put(x + Math.sign(u - x) * s, y)
      else put(u, y + Math.sign(v - y) * (s - across))
    }
  }
  stay(0, 50); go(0, 1, 28); stay(1, 62); go(1, 2, 22); stay(2, 18); go(2, 1, 16)
  stay(1, 20); go(1, 3, 16); stay(3, 26); go(3, 0, 26)
  stay(0, RATES.pointsPerDevice - points.length)
  return points
}
const mollstrasse: Wall = {
  tiles(g, cols, rows, t, _look, m) {
    m.trace ??= inventedTrace(cols, rows)
    const blockW = Math.round(cols / (isNarrow(cols) ? 6 : 11))
    const blockH = Math.round(rows / 5)
    fillTiles(g, cols, rows, (x, y) =>
      (x + 2) % blockW < 2 || (y + 3) % blockH < 2
        ? rgb('#EEF7F2')
        : mix(rgb('#C6DDD3'), rgb('#A3C6B8'), hash(Math.floor((x + 2) / blockW), Math.floor((y + 3) / blockH)) * 0.8))
    const n = Math.min(m.trace.length, Math.floor((t * 15 + 60) % 460))
    m.shown = n
    for (let i = 0; i < n; i++) box(g, css(mix(rgb('#E84C93'), rgb('#7C0F43'), i / m.trace.length)), m.trace[i][0], m.trace[i][1], 1, 1)
    if (n < m.trace.length) {
      const [x, y] = m.trace[Math.max(0, n - 1)]
      const r = 1 + ((t * 3) % 1) * 3
      g.strokeStyle = '#7C0F43'
      g.lineWidth = 0.9
      g.strokeRect(x - r + 0.5, y - r + 0.5, r * 2, r * 2)
      box(g, INK, x, y, 1, 1)
    }
  },
  marks(m) {
    const after = [40, 125, 175, 255]
    const offset = [0.2, -0.12, 0.2, 0.19]
    return PLACES.map(([x, y], i) => ({ x, y: y + offset[i], shown: (m.shown ?? 0) > after[i] }))
  },
}

/** Radio cells that switch on in turn and catch every phone inside. */
const luftbruecke: Wall = {
  tiles(g, cols, rows, t, _look, m) {
    m.phones ??= Array.from({ length: Math.round((cols * rows) / 13) }, (_, i) => [
      Math.floor(1 + hash(i, 71) * (cols - 2)),
      Math.floor(1 + hash(i, 72) * (rows - 3)),
      hash(i, 73),
    ])
    const masts = [[0.2, 0.62], [0.52, 0.34], [0.82, 0.66], [0.36, 0.8]].map(([x, y]) => [Math.floor(x * cols), Math.floor(y * rows)])
    const period = 4.2
    const k = Math.floor(t / period)
    const u = (t % period) / period
    const reach = Math.min(cols, rows * 1.5) * 0.42
    const r = reach * clamp(u * 1.5, 0, 1)
    const [mx, my] = masts[k % 4]
    const [ox, oy] = masts[(k + 3) % 4]
    fillTiles(g, cols, rows, (x, y) => {
      const d = Math.hypot(x - mx, y - my)
      const ground = mix(rgb('#7CA3C4'), rgb('#9DBED9'), 0.7 * noise(x / 12, y / 8))
      if (d >= r) return ground
      return mix(ground, rgb('#E9F3FA'), Math.abs(d - r) < 1.3 ? 0.95 : 0.25 + 0.3 * clamp(Math.sin(d * 1.1 - t * 7), 0, 1))
    })
    for (const [x, y] of masts) {
      g.strokeStyle = INK
      g.lineWidth = 1
      g.beginPath()
      g.moveTo(x - 2.5, y + 7)
      g.lineTo(x + 0.5, y - 3)
      g.lineTo(x + 3.5, y + 7)
      g.moveTo(x - 1.5, y + 3)
      g.lineTo(x + 2.5, y + 3)
      g.stroke()
      box(g, '#E23D28', x, y - 4, 1, 2)
    }
    for (const [x, y, delay] of m.phones) {
      const caught = Math.hypot(x - mx, y - my) < r || (Math.hypot(x - ox, y - oy) < reach && u < delay * 0.7)
      box(g, caught ? '#FFD21F' : '#23394D', x, y, 1, 2)
    }
  },
}

/** Four buildings on their way up. The progress is drawn, not measured; the caption says so. */
const marienpark: Wall = {
  tiles(g, cols, rows, t) {
    const ground = Math.round(rows * 0.9)
    const plot = cols / 4
    fillTiles(g, cols, rows, (x, y) =>
      y >= ground
        ? mix(rgb('#8A6B3F'), rgb('#6B5230'), hash(x, y))
        : mix(rgb('#B9CBA0'), rgb('#7F9A6A'), 1 - y / ground + 0.15 * noise(x / 10, y / 5)))
    ;[0.86, 0.6, 0.36, 0.12].forEach((done, i) => {
      const x = Math.round(i * plot + 2)
      const w = Math.round(plot - 4)
      const top = Math.round(rows * (0.34 + 0.05 * (i % 2)))
      const h = ground - top
      const filled = Math.round(ground - h * done)
      box(g, '#39452D', x, filled, w, ground - filled)
      for (let y = ground - 2; y > filled; y -= 3) {
        for (let q = x + 1; q < x + w - 1; q += 2) {
          const kind = hash(q, y)
          const lamp = hash(q * 7 + Math.floor(t * (1.5 + kind * 3)), y)
          const colour = kind < 0.5 ? (lamp < 0.5 ? '#7CFF9B' : '#1F6B3A') : lamp < 0.3 ? '#FFD25A' : '#56633F'
          box(g, colour, q, y - 1, 1, 2)
        }
      }
      for (let q = x; q <= x + w; q += Math.max(4, Math.round(w / 5))) box(g, '#39452D', q, top, 1, h)
      for (let y = top; y < ground; y += Math.max(5, Math.round(h / 5))) box(g, '#39452D', x, y, w + 1, 1)
    })
    const mast = Math.round(cols * 0.73)
    const jib = Math.round(rows * 0.1)
    const arm = rows * (isNarrow(cols) ? 0.5 : 0.85)
    const hook = mast - arm * (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.35)))
    const rope = rows * (0.2 + 0.1 * Math.sin(t * 0.5))
    box(g, '#E2A100', mast, jib, 1, ground - jib)
    box(g, '#E2A100', mast - arm, jib, arm + rows * 0.25, 1)
    box(g, INK, mast + rows * 0.18, jib + 1, rows * 0.08, 3)
    box(g, INK, hook, jib + 1, 1, rope)
    box(g, '#E23D28', hook - 2, jib + 1 + rope, 5, 3)
  },
}

/** One box per hour that footage is kept: one records while the oldest is wiped. */
const holzmarktstrasse: Wall = {
  tiles(g, cols, rows, t) {
    const n = COUNTS.hoursKept
    const nx = isNarrow(cols) ? 8 : 12
    const cw = cols / nx
    const ch = rows / (n / nx)
    const period = 2.4
    const hour = Math.floor(t / period) + 40
    const u = (t % period) / period
    const head = hour % n
    box(g, '#7A2F08', 0, 0, cols, rows)
    for (let i = 0; i < n; i++) {
      const col = i % nx
      const row = Math.floor(i / nx)
      const x = Math.round(col * cw)
      const y = Math.round(row * ch)
      const w = Math.round((col + 1) * cw) - x - 1
      const h = Math.round((row + 1) * ch) - y - 1
      const age = mod(head - i, n)
      const recording = age === 0
      const colour: Rgb = mix(rgb('#FFE2B8'), rgb('#C9551A'), age / (n + 2))
      box(g, css(colour), x, y, w, h)
      box(g, css(mix(colour, rgb('#5A1F05'), 0.35)), x, y + h - 1, w, 1)
      for (let p = 0; p < 3; p++) {
        const scene = hour - age
        if (hash(scene, p + 80) < 0.25) continue
        const drift = recording ? t * 3 * (p % 2 ? 1 : -1) : 0
        box(g, css(mix(rgb('#3A1404'), colour, age / (n + 23))), x + mod(hash(scene, p + 90) * w + drift, w - 1), y + h - 4, 1, 3)
      }
      if (recording && (t * 2) % 1 < 0.6) box(g, '#D11F1F', x + w - 2, y + 1, 1, 1)
      if (age === n - 1) box(g, '#5E2206', x, y, w * u, h)
    }
  },
}

/** Card drawers that open under the pointer. */
const normannenstrasse: Wall = {
  tiles(g, cols, rows, t, look) {
    const dw = 8
    const dh = 6
    const nx = Math.ceil(cols / dw)
    const ny = Math.ceil(rows / dh)
    const ox = Math.floor((cols - nx * dw) / 2)
    const oy = Math.floor((rows - ny * dh) / 2)
    box(g, '#3E2A14', 0, 0, cols, rows)
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const x = ox + i * dw
        const y = oy + j * dh
        const tone = hash(i, j + 100)
        const near = look.active ? clamp(1.35 - Math.hypot(x + 4 - look.x, y + 3 - look.y) / 11, 0, 1) : 0
        const itself = clamp(Math.sin(t * 0.55 + tone * 40) * 5 - 4.1, 0, 1)
        const pulled = Math.round(Math.max(near, itself) * 3)
        box(g, css(mix(rgb('#A47C4C'), rgb('#7A5830'), tone)), x, y, dw - 1, dh - 1)
        for (let k = 0; k < pulled; k++) box(g, k % 2 ? '#E9DDB9' : '#CDBB8A', x, y + k, dw - 1, 1)
        if (pulled) box(g, css(mix(rgb('#C99B62'), rgb('#A47C4C'), tone)), x, y + pulled, dw - 1, dh - 1)
        box(g, pulled ? '#F6EED6' : '#EADFC0', x + 2, y + pulled + 1, 3, 1)
        box(g, '#2A1B0B', x + 3, y + pulled + 3, 1, 1)
      }
    }
  },
}

/** A street at dusk, watched by one counter per lit window. */
const yorckstrasse: Wall = {
  tiles(g, cols, rows, t, _look, m) {
    const street = Math.round(rows * 0.82)
    fillTiles(g, cols, rows, (x, y) =>
      y >= street
        ? rgb(y === street ? '#8793A8' : '#39424F')
        : mix(rgb('#1B2C50'), rgb('#2C4474'), 0.8 * noise(x / 15, y / 10)))
    m.traffic = []
    for (let i = 0; i < 7; i++) {
      const kind = i % 3 // car, bike, person on foot
      const dir = i % 2 ? 1 : -1
      const v = [13, 7, 3.2][kind] * (0.85 + hash(i, 110) * 0.3)
      const x = mod((i / 7) * (cols + 30) + dir * v * t, cols + 30) - 15
      const y = rows - (dir > 0 ? 2 : 4)
      m.traffic.push([x / cols, (y - 2) / rows])
      if (kind === 0) {
        box(g, ['#E23D28', '#F0A400', '#F4F4EE'][Math.floor(i / 3) % 3], x - 5, y - 3, 10, 3)
        box(g, '#BFE3FF', x - 2, y - 5, 5, 2)
        box(g, '#0A0D10', x - 4, y, 2, 1)
        box(g, '#0A0D10', x + 2, y, 2, 1)
        box(g, '#FFF3B0', dir > 0 ? x + 5 : x - 6, y - 2, 1, 1)
      } else if (kind === 1) {
        box(g, '#009C98', x - 2, y, 1, 1)
        box(g, '#009C98', x + 2, y, 1, 1)
        box(g, '#FFFFFF', x, y - 4, 1, 4)
        box(g, '#FFD21F', x, y - 5, 1, 1)
      } else {
        box(g, '#F6B6C8', x, y - 3, 1, 4)
        box(g, '#FFFFFF', x, y - 4, 1, 1)
      }
    }
  },
  detail(c, w, h, t, look, m) {
    const n = COUNTS.windows
    const facade = h * 0.8
    const [nx, ny] = gridFor(n, w, facade, 0.85, true)
    const cw = w / nx
    const ch = facade / ny
    const pw = cw * 0.66
    const ph = ch * 0.74
    for (let i = 0; i < n; i++) {
      const x = ((i % nx) + 0.5) * cw
      const y = (Math.floor(i / nx) + 0.5) * ch + h * 0.01
      let target: Point = [look.x, look.y]
      if (!look.active) {
        // Without a visitor, every window follows whatever is passing closest to it.
        let closest = Infinity
        for (const [u, v] of m.traffic as Point[]) {
          const d = Math.abs(u * w - x)
          if (d < closest) {
            closest = d
            target = [u * w, v * h]
          }
        }
      }
      c.fillStyle = css(mix(rgb('#FFD25A'), rgb('#FFF0BE'), hash(i, 120)))
      c.fillRect(x - pw / 2, y - ph / 2, pw, ph)
      drawEye(c, x, y, Math.min(pw, ph) * 0.36, target[0], target[1], {
        open: blink(t, i), iris: '#007F7B', rimWidth: Math.max(1, pw * 0.05), lid: '#E0A93A',
      })
    }
  },
}

export const WALLS: Record<string, Wall> = {
  ber,
  suedkreuz,
  alexanderplatz,
  'schoenhauser-allee': schoenhauserAllee,
  oberbaumbruecke,
  'kottbusser-tor': kottbusserTor,
  tauentzienstrasse,
  hauptbahnhof,
  mollstrasse,
  luftbruecke,
  marienpark,
  holzmarktstrasse,
  normannenstrasse,
  yorckstrasse,
}

/** The running number next to a station name after t seconds, where there is one. */
export const LIVE: Record<string, (t: number, format: (n: number, money?: boolean) => string) => string> = {
  oberbaumbruecke: (t, f) => f(Math.floor(t / RATES.secondsPerBike + 0.5)),
  tauentzienstrasse: (t, f) => f(Math.floor(t / RATES.secondsPerPedestrian)),
  hauptbahnhof: (t, f) => f(t * RATES.eurosPerSecond, true),
}
