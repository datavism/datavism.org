// Draws the network on a canvas and keeps the station links on top of it in place.
import { COUNTS, LINES, STATIONS, lineColour, stationIndex, type Point } from './network'
import { TAU, blink, clamp, drawEye, mod, type Ctx } from './draw'
import { linePoints, neighbours, ringDots, stopAt, toKm } from './geometry'
import { clock, gazeOn, idleSeconds, needsMeasuring, pixelRatio, reducedMotion, type Gaze } from './stage'

const PAPER = '#F5F8F7'
const BER = stationIndex('ber')
const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)

export function createMap(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!
  const c = canvas.getContext('2d')!
  const links = STATIONS.map((s) => root.querySelector<HTMLAnchorElement>(`a[href="#${s.id}"]`)!)
  const lines = LINES.filter((l) => l.id !== 'countback').map((l) => ({ colour: l.colour, points: linePoints(l.id) }))
  const dots = ringDots(COUNTS.windows)
  const gaze: Gaze = { active: false }

  let size = { w: 0, h: 0, ratio: 1, narrow: false, radius: 14, stroke: 10 }
  let toMap = (p: Point): Point => p
  let toCity = (p: Point): Point => p
  let onMap: Point[] = []
  let inCity: Point[] = []
  let now: Point[] = []
  let stops: number[] | null = null
  let web: [number, number][] = []
  let cityLayer: HTMLCanvasElement | null = null
  let city = 0 // 0 = map, 1 = city
  let cityWanted = 0
  let crowded = false // stations sit so close in the city view that some labels change sides
  let built = reducedMotion.matches ? 9 : 0 // seconds since the lines started to grow

  function measure() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const ratio = pixelRatio()
    const narrow = w < 620
    canvas.width = w * ratio
    canvas.height = h * ratio
    const radius = narrow ? 11.5 : clamp(Math.min(w, h) * 0.021, 13, 19)
    size = { w, h, ratio, narrow, radius, stroke: narrow ? 8 : clamp(radius * 0.75, 10, 14) }

    // schematic map
    let mw = w - (narrow ? 24 : 140)
    let mh = h - (narrow ? 52 : 68)
    if (!narrow) {
      mw = Math.min(mw, mh * 1.32)
      mh = Math.min(mh, mw * 1.15)
    }
    const left = (w - mw) / 2 + (narrow ? 0 : 6)
    const top = (h - mh) / 2
    toMap = ([x, y]) => [left + (x / 1000) * mw, top + (y / 1000) * mh]
    onMap = STATIONS.map((s) => toMap(s.schema))

    // City view: true positions, framed around everything except the far-off airport.
    const km = STATIONS.filter((_, i) => i !== BER).map((s) => toKm(s.geo))
    const xs = km.map((p) => p[0])
    const ys = km.map((p) => p[1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const scale = Math.min((mw * (narrow ? 0.8 : 1)) / (x1 - x0), (mh * 0.94) / (y1 - y0))
    crowded = scale < 75 // pixels per kilometre
    const cx = w / 2 - ((x0 + x1) / 2) * scale - (narrow ? 4 : 0)
    const cy = h / 2 - ((y0 + y1) / 2) * scale
    toCity = (p) => {
      const [x, y] = toKm(p)
      return [cx + x * scale, cy + y * scale]
    }
    inCity = STATIONS.map((s) => toCity(s.geo))
    // The airport stays at the edge, in its true direction. Its label says how far it is.
    const [bx, by] = inCity[BER]
    const k = Math.min(1, (w / 2 - 26) / Math.abs(bx - w / 2), (h / 2 - 30) / Math.abs(by - h / 2))
    inCity[BER] = [w / 2 + (bx - w / 2) * k, h / 2 + (by - h / 2) * k]
    placeLabels()
    paintCity()
  }

  function placeLabels() {
    STATIONS.forEach(({ label }, i) => {
      links[i].dataset.side = cityWanted ? ((crowded && label.cityCrowded) || label.city) : label.map
    })
  }

  function paintCity() {
    if (!stops || !size.w) return
    cityLayer = document.createElement('canvas')
    cityLayer.width = canvas.width
    cityLayer.height = canvas.height
    const g = cityLayer.getContext('2d')!
    g.scale(size.ratio, size.ratio)
    const at = Array.from({ length: stops.length / 3 }, (_, i) => toCity(stopAt(stops!, i)))
    g.strokeStyle = '#B7C5C8'
    g.lineWidth = size.narrow ? 1 : 1.5
    g.beginPath()
    for (const [a, b] of web) {
      g.moveTo(...at[a])
      g.lineTo(...at[b])
    }
    g.stroke()
    g.fillStyle = '#93A6AB'
    at.forEach(([x, y], i) => {
      if (x < -4 || y < -4 || x > size.w + 4 || y > size.h + 4) return
      g.beginPath()
      g.arc(x, y, [0, 1.3, 2, 3.1][stops![i * 3 + 2]] * (size.narrow ? 0.85 : 1), 0, TAU)
      g.fill()
    })
  }

  async function setView(view: 'map' | 'city') {
    cityWanted = view === 'city' ? 1 : 0
    placeLabels()
    const label = links[BER].querySelector('span')!
    label.textContent = (cityWanted ? label.dataset.city : label.dataset.map) ?? ''
    if (cityWanted && !stops) {
      stops = (await import('./stops.json')).default as number[]
      web = neighbours(stops)
      paintCity()
    }
  }

  function drawRing(c: Ctx, opacity: number) {
    const shown = clamp(built / 1.5, 0, 1) * dots.length
    c.globalAlpha = opacity
    c.fillStyle = lineColour('countback')
    for (let i = 0; i < shown; i++) {
      const wave = mod(i / dots.length - clock.time * 0.06, 1)
      const [x, y] = toMap(dots[i])
      c.beginPath()
      c.arc(x, y, (size.narrow ? 2 : 3) * (1 + 0.75 * clamp(1 - wave * 9, 0, 1)), 0, TAU)
      c.fill()
    }
    c.globalAlpha = 1
  }

  function drawLine(c: Ctx, line: (typeof lines)[number], index: number, morph: number) {
    const path = line.points.map((p): Point => {
      const [x, y] = toMap(p.at)
      const a = inCity[p.from]
      const b = inCity[p.to]
      return [
        x + (a[0] + (b[0] - a[0]) * p.share - x) * morph,
        y + (a[1] + (b[1] - a[1]) * p.share - y) * morph,
      ]
    })
    const run = [0]
    for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))
    const total = run[run.length - 1]
    const grown = easeInOut(clamp((built - 0.12 * index) / 1.4, 0, 1)) * total
    if (grown <= 0) return
    c.lineJoin = c.lineCap = 'round'
    c.setLineDash(grown < total ? [grown, total * 2] : [])
    c.beginPath()
    path.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)))
    c.lineWidth = size.stroke + 6
    c.strokeStyle = PAPER
    c.stroke()
    c.lineWidth = size.stroke
    c.strokeStyle = line.colour
    c.stroke()
    c.setLineDash([])
    if (grown < total) return

    // Two trains per line, back and forth.
    const at = (d: number): Point => {
      const s = clamp(d, 0, total)
      let i = 1
      while (i < run.length - 1 && run[i] < s) i++
      const k = (s - run[i - 1]) / (run[i] - run[i - 1] || 1)
      return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k]
    }
    const length = size.stroke * 3.4
    c.strokeStyle = '#fff'
    c.lineWidth = size.stroke * 0.46
    for (let n = 0; n < 2; n++) {
      const u = (clock.time * (size.narrow ? 34 : 58) + total * (n + 0.17 * index)) % (total * 2)
      const middle = u < total ? u : total * 2 - u
      c.beginPath()
      for (let q = 0; q <= 6; q++) {
        const p = at(middle - length / 2 + (length * q) / 6)
        if (q) c.lineTo(...p)
        else c.moveTo(...p)
      }
      c.stroke()
    }
  }

  function drawStations(c: Ctx, look: { x: number; y: number }) {
    // Left alone for a while, all of them look straight at you now and then.
    const staring = idleSeconds() > 9 && clock.time % 11 > 8.2
    STATIONS.forEach((s, i) => {
      const arrived = clamp((built - 0.5 - i * 0.075) / 0.35, 0, 1)
      if (!arrived) return
      const [x, y] = now[i]
      const r = size.radius * (arrived < 1 ? 1.25 * Math.sin(arrived * 2.2) : 1)
      const colour = lineColour(s.line)
      c.fillStyle = PAPER
      c.beginPath()
      c.arc(x, y, r + 3, 0, TAU)
      c.fill()
      if (s.eye === 'planned') {
        c.fillStyle = '#fff'
        c.beginPath()
        c.arc(x, y, r, 0, TAU)
        c.fill()
        c.setLineDash([r * 0.5, r * 0.36])
        c.lineCap = 'butt'
        c.lineWidth = r * 0.24
        c.strokeStyle = colour
        c.stroke()
        c.setLineDash([])
      } else {
        const open = s.eye === 'shut' ? 0 : Math.min(s.eye === 'half' ? 0.58 : 1, blink(clock.time, i))
        drawEye(c, x, y, r, staring ? x : look.x, staring ? y : look.y, {
          open, lid: colour, rimWidth: r * 0.22, pupil: staring ? 0.62 : 0.5,
        })
      }
      links[i].style.transform = `translate(${x}px,${y}px)`
      if (arrived >= 1) links[i].classList.add('ready')
    })
  }

  function draw(dt: number) {
    if (needsMeasuring(canvas, size)) measure()
    if (!size.w) return
    built += dt * (clock.paused ? 9 : 1)
    city = reducedMotion.matches ? cityWanted : clamp(city + Math.sign(cityWanted - city) * (dt / 0.95), 0, 1)
    const morph = easeInOut(city)
    now = onMap.map(([x, y], i) => [x + (inCity[i][0] - x) * morph, y + (inCity[i][1] - y) * morph])
    c.setTransform(size.ratio, 0, 0, size.ratio, 0, 0)
    c.clearRect(0, 0, size.w, size.h)
    if (morph > 0 && cityLayer) {
      c.globalAlpha = morph
      c.drawImage(cityLayer, 0, 0, size.w, size.h)
      c.globalAlpha = 1
    }
    if (morph < 1) drawRing(c, 1 - morph)
    lines.forEach((line, i) => drawLine(c, line, i, morph))
    drawStations(c, gazeOn(canvas, gaze))
  }

  return {
    draw,
    setView,
    /** Centre of a station in page coordinates and the size of its pupil, once drawn. */
    eyeOf(id: string): { x: number; y: number; r: number } | null {
      const p = now[stationIndex(id)]
      if (!p) return null
      const box = canvas.getBoundingClientRect()
      return { x: box.left + p[0], y: box.top + p[1], r: size.radius * 0.5 }
    },
    focus: (id: string) => links[stationIndex(id)].focus({ preventScroll: true }),
  }
}
