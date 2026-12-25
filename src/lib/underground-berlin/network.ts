// The network behind "Underground Berlin": lines, stations and where they sit.
// Everything the browser needs to draw lives here. The words and the sources
// are in copy.ts and are rendered into the page at build time.

export type LineId = 'face' | 'movement' | 'place' | 'file' | 'countback'
export type Side = 'l' | 'r' | 't' | 'b' | 'bl' | 'br'
/** Every station is drawn as an eye. Closed ones are shut, planned ones have no pupil yet. */
export type Eye = 'open' | 'half' | 'shut' | 'planned'
export type Point = [number, number]

export interface Line {
  id: LineId
  colour: string
}

export interface Station {
  /** Doubles as the address: /#kottbusser-tor */
  id: string
  line: LineId
  /** Position on the schematic map, 0–1000 on both axes. */
  schema: Point
  /** Nearest public transport stop, [longitude, latitude], from VBB open data. */
  geo: Point
  eye: Eye
  /** Colour behind the mosaic; the opening eye fills the screen with it. */
  wall: string
  /** Where the label sits: on the map, in the city view, and there when it is drawn small. */
  label: { map: Side; city: Side; cityCrowded?: Side }
}

export const LINES: Line[] = [
  { id: 'face', colour: '#D63420' },
  { id: 'movement', colour: '#1C56D6' },
  { id: 'place', colour: '#F0A400' },
  { id: 'file', colour: '#5A2A82' },
  { id: 'countback', colour: '#009C98' },
]

/** In the order of the ride. */
export const STATIONS: Station[] = [
  { id: 'ber', line: 'face', schema: [800, 930], geo: [13.5099, 52.3646], eye: 'open', wall: '#8C2233', label: { map: 't', city: 'l' } },
  { id: 'suedkreuz', line: 'face', schema: [330, 660], geo: [13.3656, 52.4755], eye: 'shut', wall: '#D79A12', label: { map: 'l', city: 'l' } },
  { id: 'alexanderplatz', line: 'face', schema: [520, 330], geo: [13.4113, 52.5215], eye: 'half', wall: '#0C6C72', label: { map: 'l', city: 'l', cityCrowded: 'bl' } },
  { id: 'schoenhauser-allee', line: 'movement', schema: [600, 80], geo: [13.4151, 52.5493], eye: 'half', wall: '#DCD3BC', label: { map: 'l', city: 'l' } },
  { id: 'oberbaumbruecke', line: 'movement', schema: [860, 500], geo: [13.4474, 52.5032], eye: 'open', wall: '#A9452B', label: { map: 'l', city: 'r', cityCrowded: 'br' } },
  { id: 'kottbusser-tor', line: 'movement', schema: [500, 580], geo: [13.4177, 52.499], eye: 'open', wall: '#22418F', label: { map: 'b', city: 'br', cityCrowded: 'b' } },
  { id: 'tauentzienstrasse', line: 'movement', schema: [110, 490], geo: [13.3426, 52.5021], eye: 'open', wall: '#E3AFBE', label: { map: 't', city: 't' } },
  { id: 'hauptbahnhof', line: 'place', schema: [250, 250], geo: [13.3691, 52.5256], eye: 'open', wall: '#262B33', label: { map: 'l', city: 'l' } },
  { id: 'mollstrasse', line: 'place', schema: [650, 250], geo: [13.4199, 52.5252], eye: 'open', wall: '#C6DDD3', label: { map: 't', city: 't' } },
  { id: 'luftbruecke', line: 'place', schema: [460, 730], geo: [13.3859, 52.4849], eye: 'open', wall: '#7CA3C4', label: { map: 'r', city: 'b', cityCrowded: 'br' } },
  { id: 'marienpark', line: 'file', schema: [400, 940], geo: [13.3765, 52.4373], eye: 'planned', wall: '#4C5B3C', label: { map: 'l', city: 'l' } },
  { id: 'holzmarktstrasse', line: 'file', schema: [720, 430], geo: [13.4237, 52.5135], eye: 'open', wall: '#DE6A22', label: { map: 't', city: 't', cityCrowded: 'r' } },
  { id: 'normannenstrasse', line: 'file', schema: [925, 430], geo: [13.4875, 52.5125], eye: 'shut', wall: '#85633B', label: { map: 't', city: 't' } },
  { id: 'yorckstrasse', line: 'countback', schema: [285, 755], geo: [13.3722, 52.4924], eye: 'open', wall: '#1B2C50', label: { map: 'l', city: 'l' } },
]

/** How the lines run on the schematic map: names are stations, pairs are bends. */
export const ROUTES: Partial<Record<LineId, (string | Point)[]>> = {
  face: ['ber', [600, 930], 'suedkreuz', [330, 520], 'alexanderplatz'],
  movement: ['schoenhauser-allee', [860, 340], 'oberbaumbruecke', [780, 580], 'kottbusser-tor', [200, 580], 'tauentzienstrasse'],
  place: ['hauptbahnhof', 'mollstrasse', [650, 540], 'luftbruecke'],
  file: ['marienpark', [480, 940], [720, 700], 'holzmarktstrasse', 'normannenstrasse'],
}

/** Corners of the ring. It is drawn as COUNTS.windows dots and ends at Yorckstraße. */
export const RING: Point[] = [[390, 140], [690, 140], [900, 350], [900, 650], [690, 860], [390, 860], [180, 650], [180, 350]]

/** The sourced quantities that the pictures count out one by one. Sources: copy.ts. */
export const COUNTS = {
  /** Südkreuz: people a day in front of the test cameras, and volunteers. */
  passersBy: 26_000,
  volunteers: 312,
  /** Schönhauser Allee: cameras in the supermarket. */
  supermarketCameras: 400,
  /** Oberbaumbrücke: bike rides counted in 2025. */
  bikeRides: 4_039_157,
  /** Kottbusser Tor: cameras, and the sites they hang at. */
  squareCameras: 30,
  squareSites: 15,
  /** Tauentzienstraße: people counted in 2025. */
  pedestrians: 17_300_000,
  /** Hauptbahnhof: screens, and the list price in euros of one week, Mon–Sun, 6–24 h. */
  screens: 281,
  weekPrice: 88_436.84,
  weekHours: 7 * 18,
  /** Mollstraße: location points and devices in the free sample. */
  locations: 3_600_000_000,
  devices: 11_000_000,
  /** Holzmarktstraße: hours that footage is kept. */
  hoursKept: 72,
  /** Normannenstraße: index cards kept in Berlin. */
  indexCards: 22_800_000,
  /** Yorckstraße: window counters on loan, roughly. */
  windows: 200,
} as const

const SECONDS_PER_YEAR = 365 * 24 * 3600

/** Average rates, derived from the numbers above and never typed by hand. */
export const RATES = {
  secondsPerBike: SECONDS_PER_YEAR / COUNTS.bikeRides,
  secondsPerPedestrian: SECONDS_PER_YEAR / COUNTS.pedestrians,
  eurosPerSecond: COUNTS.weekPrice / (COUNTS.weekHours * 3600),
  strangersPerVolunteer: Math.round(COUNTS.passersBy / COUNTS.volunteers),
  pointsPerDevice: Math.round(COUNTS.locations / COUNTS.devices),
}

export const stationIndex = (id: string) => STATIONS.findIndex((s) => s.id === id)
export const lineColour = (id: LineId) => LINES.find((l) => l.id === id)!.colour

/** Black or white text on a line colour, whichever reads better (WCAG contrast). */
export function textOn(hex: string): '#14181B' | '#FFFFFF' {
  const channel = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  const lum = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  return lum > 0.2 ? '#14181B' : '#FFFFFF'
}
