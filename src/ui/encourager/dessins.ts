// Petits dessins en papier plié autour de Barza qui encourage (SVG, repère : unités du modèle, le sol à y = 0) :
// nuages de poussière, traits de vitesse, et la plume qu'il laisse derrière lui.
import { borne, doux, pop } from '../film/temps'
import { facette, ligne, type Point } from '../film/papier'
import { CONTACTS, positionA, type Deroule } from './deroule'

/** Contour des pans, à l'échelle de ce repère. */
const TRAIT = 0.012
const pan = (points: readonly Point[], couleur: string) => facette(points, couleur, TRAIT)

export interface Nuage {
  /** Instant et lieu de naissance. */
  t: number
  x: number
  /** Sens (-1 gauche, 1 droite) et force : taille et distance parcourue. */
  sens: number
  force: number
}

const DUREE_NUAGE = 0.66
/** Un nuage est fait de quatre boules de papier : décalage, rayon. */
const BOULES = [[-0.62, -0.2, 0.62], [0.6, -0.16, 0.56], [0.02, -0.52, 0.78], [0.05, -0.05, 0.7]]
const COTES = 9

/** Une boule pliée : pans presque blancs vers la lumière (en haut à gauche), beige clair dessous ; le sol la coupe à plat. */
function boule(cx: number, cy: number, rayon: number, angle: number): string {
  const sommet = (i: number): Point => {
    const a = (i / COTES) * 2 * Math.PI + angle
    return [cx + Math.cos(a) * rayon, Math.min(0, cy + Math.sin(a) * rayon * 0.94)]
  }
  const coeur: Point = [cx - rayon * 0.2, Math.min(0, cy - rayon * 0.25)]
  return Array.from({ length: COTES }, (_, i) => {
    const milieu = ((i + 0.5) / COTES) * 2 * Math.PI + angle
    const ombre = Math.cos(milieu - 1.05) // 1 : pan tourné vers le bas à droite
    return pan([coeur, sommet(i), sommet(i + 1)], ombre > 0.55 ? '#e6dbc7' : ombre > -0.2 ? '#f0e8d9' : '#f8f3e9')
  }).join('')
}

export function nuage({ t: debut, x, sens, force }: Nuage, rang: number, t: number): string {
  const k = (t - debut) / DUREE_NUAGE
  if (k <= 0 || k >= 1) return ''
  const elan = 1 - (1 - k) ** 2.6
  const taille = force * (0.14 + 0.3 * elan) * (1 - 0.45 * doux((k - 0.45) / 0.55))
  const cx = x + sens * force * 1.5 * elan
  const cy = -taille * 0.5 - force * 0.3 * elan ** 2
  const boules = BOULES.map(([dx, dy, r], i) => boule(cx + dx * taille, cy + dy * taille, r * taille, rang + i * 0.8 + sens * elan * 0.7))
  return `<g opacity="${(1 - doux((k - 0.45) / 0.55)).toFixed(3)}">${boules.join('')}</g>`
}

/** Nuages soulevés quand il file : position, sens, force. */
const NUAGES_DU_DEPART = [[-0.5, -1, 1.25], [-0.1, -1, 0.95], [0.4, -0.5, 1.1], [1.1, -0.4, 0.8], [2, -0.3, 0.6]]

/** Tous les nuages de la scène : à chaque contact en roulant, à l'atterrissage, sous ses pattes, et au départ. */
function nuages(d: Deroule, demi: number): Nuage[] {
  const enRoulant = CONTACTS.flatMap((t) => [-1, 1].map((sens) => ({ t, x: positionA(d, t, demi) + sens * 0.6, sens, force: 0.7 })))
  const atterrissage = [
    { t: d.pose, x: 0.7, sens: 1, force: 0.95 },
    { t: d.pose + 0.02, x: -1, sens: -1, force: 0.65 },
    { t: d.pose + 0.03, x: 0.4, sens: 1, force: 0.6 },
  ]
  // Un petit nuage par appui, derrière lui, de plus en plus gros.
  const surPlace = Array.from({ length: 6 }, (_, i) => {
    const t = d.course + i * 0.07
    return { t: t + 0.03, x: positionA(d, t, demi) - 0.3 - 0.12 * (i % 3), sens: -1, force: 0.6 + 0.13 * (i % 3) + 0.04 * i }
  })
  const depart = NUAGES_DU_DEPART.map(([x, sens, force], i) => ({ t: d.depart + 0.05 + i * 0.045, x, sens, force }))
  return [...enRoulant, ...atterrissage, ...surPlace, ...depart]
}

/** Traits de vitesse dans son sillage : hauteur, longueur, retard. */
const TRAITS = [[-3.5, 2.3, 0], [-2.7, 3.1, 0.03], [-1.9, 2.1, 0.06], [-1.1, 2.7, 0.02]]
function vitesse(d: Deroule, t: number, demi: number): string {
  const depuis = t - d.depart - 0.1
  if (depuis <= 0 || depuis > 0.5) return ''
  return TRAITS.map(([y, longueur, retard]) => {
    const k = borne((depuis - retard) / 0.34)
    const x = Math.min(positionA(d, t, demi) - 1.4, demi - 0.5) - retard * 9
    const l = longueur * k
    return `<g opacity="${(doux(k / 0.3) * (1 - doux((k - 0.6) / 0.4)) * 0.9).toFixed(3)}">${pan([[x, y], [x - 0.25, y - 0.03], [x - l, y], [x - 0.25, y + 0.03]], '#d8cbb4')}</g>`
  }).join('')
}

export function poussiere(d: Deroule, t: number, demi: number): string {
  return nuages(d, demi).map((n, i) => nuage(n, i, t)).join('') + vitesse(d, t, demi)
}

/** Une plume ardoise de ses ailes, pliée en deux, couchée le long de l'axe x. */
const PLUME = pan([[-0.56, 0], [-0.4, -0.13], [-0.06, -0.2], [0.02, -0.12], [0.1, -0.2], [0.42, -0.15], [0.7, 0.01]], '#7d7796')
  + pan([[-0.56, 0], [-0.44, 0.11], [-0.24, 0.15], [-0.18, 0.09], [-0.1, 0.17], [0.34, 0.14], [0.7, 0.01]], '#544e68')
  + `<path d="M${ligne([[-0.86, 0.03], [-0.5, 0], [0.5, 0]])}" fill="none" stroke="#a49dba" stroke-width=".035" stroke-linecap="round" stroke-linejoin="round"/>`

/** La plume tombe en se balançant, puis reste posée au sol. */
export function plume(d: Deroule, t: number): string {
  const depuis = t - d.depart - 0.12
  if (depuis <= 0) return ''
  const k = borne(depuis / 1.9)
  const reste = (1 - k) ** 1.2
  const balance = Math.sin(depuis * 4.4)
  // Arrachée à hauteur du dos, elle monte un peu avant de redescendre.
  const y = -0.1 - 3 * reste * (0.7 + 0.3 * pop(depuis / 0.3))
  const x = 0.3 + 0.95 * balance * reste
  const angle = -8 + 34 * Math.cos(depuis * 4.4) * reste
  return `<ellipse cx="${(x + 0.12).toFixed(3)}" cy="0" rx="${(0.72 - 0.3 * reste).toFixed(3)}" ry=".07" fill="#2a1d16" opacity="${(0.16 * (1 - reste)).toFixed(3)}"/>`
    + `<g transform="translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${angle.toFixed(2)}) scale(${pop(depuis / 0.2).toFixed(3)})">${PLUME}</g>`
}
