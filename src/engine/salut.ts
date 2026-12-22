// Salut de l'écran d'ouverture, selon l'heure locale, dans la langue apprise.
import { phrase } from './phrases-langue'

export function salut(heure: number): string {
  if (heure >= 5 && heure < 11) return phrase('salutMatin')
  if (heure >= 11 && heure < 18) return phrase('salutJour')
  return phrase('salutSoir')
}

// Losange brodé 13×13 de l'ouverture « Point de croix » (validée le 2026-12-10) :
// cellules rouges et ocre, `d` = distance au centre, qui règle l'ordre d'apparition.
export interface Point { x: number; y: number; d: number; ocre: boolean }
export function losange(): Point[] {
  const pts: Point[] = []
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 13; x++) {
      const d = Math.abs(x - 6) + Math.abs(y - 6)
      if (d === 0 || d === 3 || d === 6) pts.push({ x, y, d, ocre: d === 3 })
      else if (d === 5 && (x + y) % 2 === 0) pts.push({ x, y, d, ocre: true })
    }
  return pts
}

// Durée de l'animation (ms) : 1,2 s, ou un écran fixe de 0,3 s si les animations sont réduites.
export function dureeOuverture(reduire: boolean): number {
  return reduire ? 300 : 1200
}
