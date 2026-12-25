// What the map and the platform share: one clock, one gaze.
// Pausing (or prefers-reduced-motion) freezes both, so nothing on the page moves.

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

export const clock = {
  /** seconds of running time */
  time: 0,
  paused: reducedMotion.matches,
}

export interface Gaze {
  x?: number
  y?: number
  active: boolean
}

const pointer = { x: innerWidth / 2, y: innerHeight / 2, movedAt: -Infinity }
const follow = (e: PointerEvent) => {
  pointer.x = e.clientX
  pointer.y = e.clientY
  pointer.movedAt = performance.now()
}
addEventListener('pointermove', follow, { passive: true })
addEventListener('pointerdown', follow, { passive: true })

export const idleSeconds = () => (performance.now() - pointer.movedAt) / 1000

/** Where the eyes on `el` look: at the pointer or finger, otherwise the gaze wanders. */
export function gazeOn(el: Element, gaze: Gaze): { x: number; y: number; active: boolean } {
  if (!clock.paused || gaze.x === undefined || gaze.y === undefined) {
    const box = el.getBoundingClientRect()
    gaze.active = idleSeconds() < 4
    const x = gaze.active ? pointer.x - box.left : box.width * (0.5 + 0.46 * Math.sin(clock.time * 0.55))
    const y = gaze.active ? pointer.y - box.top : box.height * (0.5 + 0.4 * Math.sin(clock.time * 0.83 + 1))
    gaze.x = gaze.x === undefined ? x : gaze.x + (x - gaze.x) * 0.16
    gaze.y = gaze.y === undefined ? y : gaze.y + (y - gaze.y) * 0.16
  }
  return { x: gaze.x, y: gaze.y, active: gaze.active }
}

export const pixelRatio = () => Math.min(2, devicePixelRatio || 1)
