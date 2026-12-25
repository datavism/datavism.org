// Small drawing kit shared by the map and the walls. No dependencies.
import type { Point } from './network'

export type Rgb = [number, number, number]
export type Ctx = CanvasRenderingContext2D

export const TAU = Math.PI * 2
export const INK = '#14181B'

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)
export const mod = (v: number, n: number) => ((v % n) + n) % n

/** Repeatable noise in 0–1 for whole numbers. The pictures stay the same on every visit. */
export function hash(i: number, j = 0): number {
  let n = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

/** Smooth noise in 0–1. */
export function noise(x: number, y: number): number {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const ease = (k: number) => k * k * (3 - 2 * k)
  const a = ease(x - i)
  const b = ease(y - j)
  const top = hash(i, j) * (1 - a) + hash(i + 1, j) * a
  const bottom = hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a
  return top * (1 - b) + bottom * b
}

export const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]
export const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
]
export const css = (c: Rgb) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`

/** Colour every tile of the wall with a function of its column and row. */
export function fillTiles(g: Ctx, cols: number, rows: number, colour: (x: number, y: number) => Rgb) {
  const image = g.createImageData(cols, rows)
  const d = image.data
  for (let y = 0, k = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++, k += 4) {
      const c = colour(x, y)
      d[k] = c[0]
      d[k + 1] = c[1]
      d[k + 2] = c[2]
      d[k + 3] = 255
    }
  }
  g.putImageData(image, 0, 0)
}

/** A rectangle that snaps to whole tiles. */
export function box(g: Ctx, colour: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = colour
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export interface EyeStyle {
  /** 0 shut, 1 wide open */
  open?: number
  rim?: string
  rimWidth?: number
  iris?: string
  white?: string
  lid?: string
  /** pupil radius as a share of the eye */
  pupil?: number
}

/** The sign of the whole network: an interchange station that looks back. */
export function drawEye(c: Ctx, x: number, y: number, r: number, lookX: number, lookY: number, style: EyeStyle = {}) {
  const { open = 1, rim = INK, rimWidth = r * 0.2, iris = INK, white = '#fff', lid = INK, pupil = 0.5 } = style
  c.lineWidth = rimWidth
  c.strokeStyle = rim
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  if (open <= 0.06) {
    c.fillStyle = lid
    c.fill()
    c.stroke()
    c.beginPath()
    c.arc(x, y - r * 0.62, r * 0.95, TAU * 0.13, TAU * 0.37)
    c.strokeStyle = white
    c.lineWidth = Math.max(1.4, r * 0.16)
    c.lineCap = 'round'
    c.stroke()
    return
  }
  c.fillStyle = white
  c.fill()
  const dx = lookX - x
  const dy = lookY - y
  const distance = Math.hypot(dx, dy) || 1
  const reach = Math.min(r * (1 - pupil) * 0.92, distance * 0.22)
  const px = x + (dx / distance) * reach
  const py = y + (dy / distance) * reach
  c.save()
  c.beginPath()
  c.arc(x, y, r - rimWidth * 0.3, 0, TAU)
  c.clip()
  c.fillStyle = iris
  c.beginPath()
  c.arc(px, py, r * pupil, 0, TAU)
  c.fill()
  if (r > 7) {
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(px + r * 0.17, py - r * 0.18, r * 0.13, 0, TAU)
    c.fill()
  }
  if (open < 0.98) {
    c.fillStyle = lid
    c.fillRect(x - r, y - r, r * 2, r * 2 * (1 - open))
  }
  c.restore()
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.stroke()
}

/** How far eye number i is open at time t: a short blink every few seconds. */
export function blink(t: number, i: number): number {
  const period = 3.4 + hash(i, 7) * 5
  const phase = (t + hash(i, 3) * period) % period
  return phase < 0.2 ? Math.abs(1 - phase * 10) : 1
}

/** A walking stick figure standing on `ground`. */
export function drawFigure(
  g: Ctx,
  x: number,
  ground: number,
  height: number,
  stride: number,
  colour: string,
  thickness: number,
  armsUp = false,
) {
  const h = height
  const s = Math.sin(stride) * h * 0.17
  const hip = ground - h * 0.47
  const neck = ground - h * 0.79
  g.strokeStyle = colour
  g.fillStyle = colour
  g.lineWidth = thickness
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(x + s, ground)
  g.lineTo(x + s * 0.35 + h * 0.02, ground - h * 0.25)
  g.lineTo(x, hip)
  g.lineTo(x - s * 0.35 + h * 0.02, ground - h * 0.25)
  g.lineTo(x - s, ground)
  g.moveTo(x, hip)
  g.lineTo(x, neck)
  if (armsUp) {
    const wave = Math.sin(stride * 2) * h * 0.05
    g.moveTo(x - h * 0.24, ground - h * 1.02 + wave)
    g.lineTo(x - h * 0.16, ground - h * 0.82)
    g.lineTo(x, neck + h * 0.05)
    g.lineTo(x + h * 0.16, ground - h * 0.82)
    g.lineTo(x + h * 0.24, ground - h * 1.02 - wave)
  } else {
    g.moveTo(x - s * 0.9, ground - h * 0.47)
    g.lineTo(x - s * 0.5, ground - h * 0.62)
    g.lineTo(x, neck + h * 0.04)
    g.lineTo(x + s * 0.5, ground - h * 0.62)
    g.lineTo(x + s * 0.9, ground - h * 0.47)
  }
  g.stroke()
  g.beginPath()
  g.arc(x, ground - h * 0.92, h * 0.085, 0, TAU)
  g.fill()
}

/**
 * Spread n cells over w × h so that each comes as close as possible to the wanted
 * aspect ratio. With `exact`, only grids without gaps count.
 */
export function gridFor(n: number, w: number, h: number, aspect: number, exact = false): Point {
  let best: Point = [n, 1]
  let bestCost = Infinity
  for (let nx = 1; nx <= n; nx++) {
    if (exact && n % nx) continue
    const ny = Math.ceil(n / nx)
    const cost = Math.abs(Math.log(w / nx / (h / ny) / aspect)) + (nx * ny - n) / n
    if (cost < bestCost) {
      bestCost = cost
      best = [nx, ny]
    }
  }
  return best
}
