// Petits dessins en papier plié de la scène « Le retour » (SVG, repère 100 × 100) : traits d'attention, « ! », étoiles.
import { doux, pop } from '../intro/deroule'
import { etoiles, EXCLAMATION } from '../intro/dessins'
import type { DerouleRetour } from './deroule'

/** Traits d'attention autour de la huppe : angle (degrés), longueur. */
const TRAITS = [[-148, 4.4], [-120, 5.4], [-60, 5.4], [-32, 4.4]]

/** Il nous a entendus. */
function attention(d: DerouleRetour, t: number): string {
  const v = t - d.entend - 0.04
  if (v <= 0 || v >= 0.52) return ''
  const elan = pop(v / 0.18)
  const chemins = TRAITS.map(([angle, longueur]) => {
    const a = (angle * Math.PI) / 180
    const bout = (r: number) => `${(48 + Math.cos(a) * r).toFixed(2)} ${(20 + Math.sin(a) * r).toFixed(2)}`
    return `<path d="M${bout(17 + elan * 2)}L${bout(17 + elan * (2 + longueur))}"/>`
  })
  return `<g opacity="${1 - doux((v - 0.36) / 0.16)}" stroke="#e0ac2f" stroke-width="1.5" stroke-linecap="round">${chemins.join('')}</g>`
}

/** « ! » quand il nous reconnaît. */
function exclamation(d: DerouleRetour, t: number): string {
  const v = t - d.tourne - 0.56
  if (v <= 0 || t >= d.pivote + 0.2) return ''
  return `<g opacity="${1 - doux((t - d.pivote - 0.08) / 0.12)}" transform="translate(78 24) rotate(11) scale(${pop(v / 0.2)})">${EXCLAMATION}</g>`
}

/** Devant Barza ; les étoiles s'effacent quand il se met à parler doucement. */
export function effetsRetour(d: DerouleRetour, t: number): string {
  const fin = doux((t - d.bulles[1]) / 0.25)
  const joie = fin < 1 ? `<g opacity="${1 - fin}">${etoiles(t - d.bulles[0] - 0.06)}</g>` : ''
  return attention(d, t) + exclamation(d, t) + joie
}
