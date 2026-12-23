// « Bravo ! », entre le test de niveau et son résultat (demande de Léo, 2026-12-23) : Barza arrive en volant, fait un tour
// sur lui-même en l'air, puis bat des ailes face à nous et nous félicite dans une bulle.
// Tout dépend d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// Unité de longueur : celle du modèle 3D (Barza mesure un peu plus de 4 unités).
import { borne, doux, FPS } from '../film/temps'

export type Segment = 'monte' | 'tour' | 'pose' | 'plane'
/** Pour chaque mouvement de Barza : sa première image et son nombre d'images. */
export type Segments = Record<Segment, readonly [number, number]>

export interface Deroule {
  /** Il commence son tour. */
  tour: number
  /** Il nous fait face de nouveau : étoiles, mélodie. */
  face: number
  /** Il bat des ailes sur place (boucle). */
  plane: number
  bulle: number
  bouton: number
}

export function derouler(segments: Segments): Deroule {
  const duree = (s: Segment) => segments[s][1] / FPS
  const tour = duree('monte')
  const face = tour + duree('tour')
  const plane = face + duree('pose')
  return { tour, face, plane, bulle: face + 0.08, bouton: face + 0.7 }
}

/** Image de Barza à l'instant `t`. */
export function imageA(segments: Segments, d: Deroule, instant: number): number {
  // Un centième d'image d'avance : un instant qui tombe pile sur un changement donne la nouvelle image, malgré les arrondis.
  const t = instant + 0.01 / FPS
  const rang = (depuis: number) => Math.floor((t - depuis) * FPS)
  const jouer = (s: Segment, depuis: number) => segments[s][0] + borne(rang(depuis), 0, segments[s][1] - 1)
  if (t < d.tour) return jouer('monte', 0)
  if (t < d.face) return jouer('tour', d.tour)
  if (t < d.plane) return jouer('pose', d.face)
  return segments.plane[0] + (rang(d.plane) % segments.plane[1])
}

/** Pose fixe, quand les animations sont réduites : face à nous, ailes ouvertes. */
export const imageFixe = (segments: Segments): number => segments.plane[0]

export interface Place {
  /** Décalage depuis sa place finale, en unités (vers la droite, vers le bas). */
  x: number
  y: number
  /** Inclinaison, en degrés (vers la droite). */
  angle: number
}

/** Hauteur du haut de sa trajectoire, au-dessus de sa place finale. */
const SOMMET = 0.95
/** `demi` : demi-largeur de l'écran ; `bas` : distance entre sa place finale et le bas de l'écran. Dans la même unité. */
export function placeA(d: Deroule, t: number, demi: number, bas: number): Place {
  const montee = borne(t / d.tour)
  const elan = 1 - (1 - montee) ** 2
  const tour = borne((t - d.tour) / (d.face - d.tour))
  // Il arrive par le bas à gauche en virant, dépasse un peu sa place, tourne au sommet, puis redescend s'y poser.
  const x = -(demi + 1) * (1 - montee) ** 1.35 + 0.5 * Math.sin(Math.PI * tour) * doux(montee)
  const y = (bas + 3) * (1 - elan) - SOMMET * elan * (1 - doux((t - d.tour - 0.3) / 0.62))
  const pose = t - d.face
  const amorti = pose > 0 ? Math.exp(-pose * 4.5) * Math.sin(pose * 11) : 0
  // Chaque coup d'aile vers le bas le soulève (deux par boucle d'une seconde).
  const battement = 0.09 * doux((t - d.plane) / 0.4) * -Math.sin((t - d.plane) * 4 * Math.PI - 0.9)
  return { x, y: y + 0.3 * amorti + battement, angle: 24 * (1 - doux(montee)) + 8 * montee * (1 - doux(tour * 1.4)) - 7 * Math.sin(Math.PI * tour) + 4 * amorti }
}
