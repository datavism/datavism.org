// The wall of the station you are at: mosaic, grout and light, labels, running count.
import { COUNTS } from './network'
import { hash } from './draw'
import { LIVE, WALLS, type Memory } from './walls'
import { clock, gazeOn, needsMeasuring, pixelRatio, reducedMotion, type Gaze } from './stage'

/** With reduced motion the wall is a still, taken at a moment when every scene shows something. */
const STILL = 5.2

export function createPlatform(root: HTMLElement, locale: string) {
  const canvas = root.querySelector('canvas')!
  const c = canvas.getContext('2d')!
  const marks = [...root.querySelectorAll<HTMLElement>('[data-mark]')]
  const tiles = document.createElement('canvas')
  const g = tiles.getContext('2d', { willReadFrequently: true })!
  const gaze: Gaze = { active: false }
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })
  const whole = new Intl.NumberFormat(locale)

  let station: string | null = null
  let article: HTMLElement | null = null
  let live: HTMLElement | null = null
  let memory: Memory = {}
  let since = 0 // seconds at this station
  let size = { w: 0, h: 0, ratio: 1, tile: 8, cols: 0, rows: 0 }
  let relief: HTMLCanvasElement | null = null

  /** Grout, bevel and small differences in brightness, painted once per size. */
  function paintRelief() {
    relief = document.createElement('canvas')
    relief.width = canvas.width
    relief.height = canvas.height
    const r = relief.getContext('2d')!
    const s = size.tile
    r.scale(size.ratio, size.ratio)
    for (let j = 0; j < size.rows; j++) {
      for (let i = 0; i < size.cols; i++) {
        const q = hash(i, j + 500)
        r.fillStyle = q < 0.5 ? `rgba(0,0,0,${(0.5 - q) * 0.26})` : `rgba(255,255,255,${(q - 0.5) * 0.3})`
        r.fillRect(i * s, j * s, s, s)
        r.fillStyle = 'rgba(255,255,255,.2)'
        r.fillRect(i * s + 1, j * s + 1, s - 2, 1)
        r.fillStyle = 'rgba(0,0,0,.3)'
        r.fillRect(i * s, j * s, s, 0.8)
        r.fillRect(i * s, j * s, 0.8, s)
      }
    }
  }

  function measure(id: string) {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const ratio = pixelRatio()
    const standard = w < 700 ? 6 : Math.max(8, Math.round(w / 120))
    const tile = Math.max(4, Math.round(standard * (WALLS[id].grain ?? 1)))
    size = { w, h, ratio, tile, cols: Math.ceil(w / tile), rows: Math.ceil(h / tile) }
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
    tiles.width = size.cols
    tiles.height = size.rows
    memory = {}
    paintRelief()
    // Normannenstraße: how many index cards one tile stands for depends on the size of the wall.
    const cards = article?.querySelector('[data-cards]')
    if (cards) cards.textContent = whole.format(Math.round(COUNTS.indexCards / (size.cols * size.rows) / 10) * 10)
  }

  function draw(dt: number) {
    if (!station) return
    if (needsMeasuring(canvas, size)) measure(station)
    if (!size.w) return
    if (!clock.paused) since += dt
    const wall = WALLS[station]
    const t = clock.paused && reducedMotion.matches ? STILL : since
    const look = gazeOn(canvas, gaze)
    look.active &&= look.y > 0 && look.y < size.h
    if (wall.tiles) {
      wall.tiles(g, size.cols, size.rows, t, { x: look.x / size.tile, y: look.y / size.tile, active: look.active }, memory)
      const scale = size.tile * size.ratio
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.imageSmoothingEnabled = false
      c.drawImage(tiles, 0, 0, size.cols * scale, size.rows * scale)
      c.drawImage(relief!, 0, 0)
    }
    if (wall.detail) {
      c.setTransform(size.ratio, 0, 0, size.ratio, 0, 0)
      wall.detail(c, size.w, size.h, t, look, memory)
    }
    wall.marks?.(memory).forEach(({ x, y, shown }, i) => {
      marks[i].style.left = `${x * 100}%`
      marks[i].style.top = `${y * 100}%`
      marks[i].style.opacity = shown ? '1' : '0'
    })
    if (live) live.textContent = LIVE[station](since, (n, isMoney) => (isMoney ? money : whole).format(n))
  }

  return {
    draw,
    show(id: string | null, el: HTMLElement | null) {
      station = id
      article = el
      live = el?.querySelector<HTMLElement>('[data-live]') ?? null
      since = 0
      for (const mark of marks) mark.style.opacity = '0'
      const caption = el?.querySelector('[data-caption]')?.textContent ?? ''
      canvas.setAttribute('aria-label', `${canvas.dataset.alt} ${caption}`.trim())
      size.w = 0 // every station has its own tiles, so measure again
      if (id) draw(0)
    },
    /** Resuming a still picture should not jump back to an empty scene. */
    resume: () => {
      if (since < 1) since = STILL
    },
  }
}
