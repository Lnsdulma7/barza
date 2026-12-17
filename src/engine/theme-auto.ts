// Thème automatique (v0.34, choix de Léo 2026-12-17) : Ivoire de l'aube civile au crépuscule civil du soir, Broderie la nuit.
// Tout est calculé sur l'appareil à partir de la ville choisie (aucun réseau, aucun GPS) : on compare la hauteur du soleil
// à -6° (limite du crépuscule civil). Formules astronomiques simplifiées (précision de l'ordre de la minute).

export interface City { id: string; name: string; lat: number; lon: number }

export const CITIES: City[] = [
  { id: 'chisinau', name: 'Chișinău', lat: 47.01, lon: 28.86 },
  { id: 'balti', name: 'Bălți', lat: 47.76, lon: 27.93 },
  { id: 'bucarest', name: 'Bucarest', lat: 44.43, lon: 26.1 },
  { id: 'paris', name: 'Paris', lat: 48.86, lon: 2.35 },
  { id: 'lyon', name: 'Lyon', lat: 45.76, lon: 4.84 },
  { id: 'marseille', name: 'Marseille', lat: 43.3, lon: 5.37 },
  { id: 'bruxelles', name: 'Bruxelles', lat: 50.85, lon: 4.35 },
  { id: 'geneve', name: 'Genève', lat: 46.2, lon: 6.14 },
  { id: 'montreal', name: 'Montréal', lat: 45.5, lon: -73.57 },
]
export const DEFAULT_CITY = 'paris'
export const cityOf = (id?: string): City => CITIES.find((c) => c.id === id) ?? CITIES.find((c) => c.id === DEFAULT_CITY)!

/** Hauteur du soleil au-dessus de l'horizon, en degrés, à l'instant donné et au lieu donné. */
export function sunElevation(at: Date, lat: number, lon: number): number {
  const rad = Math.PI / 180
  const jd = at.getTime() / 86400000 + 2440587.5
  const n = jd - 2451545.0
  const L = (280.46 + 0.9856474 * n) % 360
  const g = ((357.528 + 0.9856003 * n) % 360) * rad
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad
  const eps = (23.439 - 0.0000004 * n) * rad
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda))
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda))
  const gmst = (280.46061837 + 360.98564736629 * n) % 360
  const ha = (((gmst + lon) * rad - ra) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI
  const el = Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha))
  return el / rad
}

/** Limite du crépuscule civil. */
export const CIVIL_TWILIGHT = -6

/** Le jour (aube civile → crépuscule civil) est-il levé à cet instant ? */
export const isDaylight = (at: Date, city: City): boolean => sunElevation(at, city.lat, city.lon) > CIVIL_TWILIGHT

/** Thème effectif : Ivoire de jour, Broderie la nuit. */
export const autoTheme = (at: Date, cityId?: string): 'ivoire' | 'broderie' => (isDaylight(at, cityOf(cityId)) ? 'ivoire' : 'broderie')
