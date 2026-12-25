// Entry point in the browser: addresses, the two transitions, the animation loop.
// The page itself is complete HTML. This script only decides what is visible and
// draws the two canvases.
import { STATIONS, lineColour, stationIndex } from './network'
import { createMap } from './map'
import { createPlatform } from './platform'
import { clock, reducedMotion } from './stage'

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!

const mapSection = $('#map')
const platformSection = $('#platform')
const curtain = $('#curtain')
const train = $('#train')
const map = createMap($('#network'))
const platform = createPlatform($('#wall'), document.documentElement.lang === 'de' ? 'de-DE' : 'en-GB')
const pageTitle = document.title

// Only one station is shown at a time from here on, so the browser must not
// scroll to it by itself when the address changes.
const articles = new Map(STATIONS.map((s) => [s.id, document.getElementById(s.id)!]))
for (const article of articles.values()) article.removeAttribute('id')

let current: string | null = null
let moving = false

const requested = () => {
  const id = location.hash.slice(1)
  return articles.has(id) ? id : null
}
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function showStation(id: string) {
  if (current) articles.get(current)!.classList.remove('here')
  current = id
  const station = STATIONS[stationIndex(id)]
  const article = articles.get(id)!
  article.classList.add('here')
  mapSection.hidden = true
  platformSection.classList.add('open')
  $('#wall').style.setProperty('--wall', station.wall)
  scrollTo(0, 0)
  platform.show(id, article)
  const name = article.querySelector('h2')!
  document.title = `${name.textContent} · ${pageTitle}`
  name.focus({ preventScroll: true })
}

function showMap() {
  const from = current
  if (from) articles.get(from)!.classList.remove('here')
  current = null
  platform.show(null, null)
  platformSection.classList.remove('open')
  mapSection.hidden = false
  document.title = pageTitle
  map.resize()
  scrollTo(0, 0)
  if (from) map.focus(from)
  if (!reducedMotion.matches) mapSection.animate([{ opacity: 0 }, { opacity: 1 }], 260)
}

/** From the map: the eye of the station opens and swallows the page. */
async function throughTheEye(id: string, eye: { x: number; y: number; r: number }) {
  const { x, y, r } = eye
  const full = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20
  curtain.style.background = STATIONS[stationIndex(id)].wall
  curtain.style.visibility = 'visible'
  await curtain.animate(
    [{ clipPath: `circle(${r}px at ${x}px ${y}px)` }, { clipPath: `circle(${full}px at ${x}px ${y}px)` }],
    { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' },
  ).finished
  showStation(id)
  await curtain.animate([{ opacity: 1 }, { opacity: 0 }], 320).finished
}

/** From station to station: a train pulls in, and behind it the wall changes. */
async function byTrain(id: string, forward: boolean) {
  scrollTo(0, 0)
  train.style.setProperty('--c', lineColour(STATIONS[stationIndex(id)].line))
  train.style.visibility = 'visible'
  const ends = [{ transform: 'translateX(105vw)' }, { transform: 'translateX(-335vw)' }]
  const ride = train.animate(forward ? ends : ends.reverse(), { duration: 1500, easing: 'cubic-bezier(.35,.1,.65,.9)' })
  await wait(750)
  showStation(id)
  await ride.finished
}

async function follow() {
  if (moving) return
  const id = requested()
  if (id === current) return
  moving = true
  try {
    const eye = id && !current ? map.eyeOf(id) : null
    if (!id) showMap()
    else if (reducedMotion.matches) showStation(id)
    else if (current) await byTrain(id, stationIndex(id) > stationIndex(current))
    else if (eye) await throughTheEye(id, eye)
    else showStation(id)
  } finally {
    for (const animation of curtain.getAnimations()) animation.cancel()
    curtain.style.visibility = 'hidden'
    train.style.visibility = 'hidden'
    moving = false
  }
  // The address may have changed again while something was moving.
  if (requested() !== current) void follow()
}

/** The other language opens at the same station. */
function keepPlace() {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[hreflang]')) link.hash = requested() ?? ''
}

addEventListener('hashchange', () => {
  keepPlace()
  void follow()
})
addEventListener('keydown', (e) => {
  if (!current || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  const i = stationIndex(current)
  if (e.key === 'ArrowRight') location.hash = STATIONS[i + 1]?.id ?? 'map'
  else if (e.key === 'ArrowLeft') location.hash = STATIONS[i - 1]?.id ?? 'map'
  else if (e.key === 'Escape') location.hash = 'map'
})

const viewButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-view]')]
for (const button of viewButtons) {
  button.addEventListener('click', () => {
    const view = button.dataset.view as 'map' | 'city'
    for (const b of viewButtons) b.setAttribute('aria-pressed', String(b === button))
    $('#city-note').hidden = view !== 'city'
    void map.setView(view)
  })
}

const pauseButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-pause]')]
const labelPause = () => {
  for (const b of pauseButtons) b.textContent = (clock.paused ? b.dataset.resume : b.dataset.pause) ?? ''
}
for (const button of pauseButtons) {
  button.addEventListener('click', () => {
    clock.paused = !clock.paused
    if (!clock.paused) platform.resume()
    labelPause()
  })
}

let resizing = 0
addEventListener('resize', () => {
  clearTimeout(resizing)
  resizing = window.setTimeout(() => {
    map.resize()
    platform.resize()
  }, 120)
})

let last = performance.now()
let due = 0
function frame(time: number) {
  const dt = Math.min(0.1, Math.max(0, time - last) / 1000)
  last = time
  if (!clock.paused) clock.time += dt
  if (!current) map.draw(dt)
  else if ((due += dt) >= 0.03) {
    platform.draw(due) // about thirty pictures a second are enough for tiles
    due = 0
  }
  requestAnimationFrame(frame)
}

labelPause()
keepPlace()
map.resize()
if (requested()) void follow()
requestAnimationFrame(frame)
