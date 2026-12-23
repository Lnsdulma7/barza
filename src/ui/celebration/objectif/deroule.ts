// Déroulé de la scène « Objectif atteint » : tout dépend d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// Élan au sol, départ en flammes, vol, étoile attrapée, tour sur lui-même, pose triomphale, puis il plane (boucle).

export const FPS = 24

export type Segment = 'elan' | 'depart' | 'vol' | 'prise' | 'tour' | 'pose' | 'gloire'
/** Pour chaque mouvement de Barza : sa première image et son nombre d'images. */
export type Segments = Record<Segment, readonly [number, number]>

export const borne = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
/** Départ et arrivée en douceur, de 0 à 1. */
export const doux = (x: number) => { const k = borne(x); return k * k * (3 - 2 * k) }
/** Départ franc, arrivée en douceur, de 0 à 1. */
export const freine = (x: number) => 1 - (1 - borne(x)) ** 3
/** Apparition avec un petit dépassement, de 0 à 1. */
export const pop = (x: number) => { const k = borne(x); return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 }
const melange = (a: number, b: number, k: number) => a + (b - a) * k

/** Instants clés, dans l'ordre. */
export const T = {
  depart: 0.5,
  vol: 0.75,
  prise: 1.88,
  /** L'étoile est dans sa main : éclair, onde, rayons. */
  eclat: 1.92,
  tour: 2.05,
  pose: 2.51,
  gloire: 2.8,
  bulle: 2.6,
  compteur: 2.8,
  compteurFin: 3.45,
  objectif: 3.2,
  gain: 3.4,
  bouton: 3.3,
} as const

/** Image de Barza à l'instant `t`. */
export function imageA(segments: Segments, t: number): number {
  const jouer = (s: Segment, dt: number) => segments[s][0] + borne(Math.floor(dt * FPS + 1e-6), 0, segments[s][1] - 1)
  const boucler = (s: Segment, dt: number) => segments[s][0] + (Math.floor(dt * FPS + 1e-6) % segments[s][1])
  if (t < T.depart) return jouer('elan', t)
  if (t < T.vol) return jouer('depart', t - T.depart)
  if (t < T.prise) return boucler('vol', t - T.vol)
  if (t < T.tour) return jouer('prise', t - T.prise)
  if (t < T.pose) return jouer('tour', t - T.tour)
  if (t < T.gloire) return jouer('pose', t - T.pose)
  return boucler('gloire', t - T.gloire)
}

/** Vitesse de la montée, de 0 à 1. */
export function vitesseA(t: number): number {
  return t < T.prise ? freine((t - T.depart) / 0.22) : (1 - borne((t - T.prise) / 0.62)) ** 2.2
}

const PAS = 1 / 120
const chemin: number[] = [0]
for (let i = 1; i * PAS < T.gloire + 0.2; i++) chemin.push(chemin[i - 1] + vitesseA(i * PAS) * PAS)
export const MONTEE = chemin[chemin.length - 1]
/** Chemin parcouru, en secondes de pleine vitesse. */
export function cheminA(t: number): number {
  const x = borne(t / PAS, 0, chemin.length - 1)
  const i = Math.floor(x)
  return melange(chemin[i], chemin[Math.min(i + 1, chemin.length - 1)], x - i)
}

export interface Cadre {
  /** Décalage de Barza (fraction de la hauteur de l'écran, vers le bas). */
  dy: number
  /** Inclinaison de la trajectoire, en radians (vers la droite). */
  angle: number
  zoom: number
}
/** Place de Barza à l'écran : il décolle, la caméra le rattrape, il s'élance vers l'étoile puis plane. */
export function cadreA(t: number): Cadre {
  const lance = freine((t - T.depart) / 0.3)
  const rattrape = doux((t - T.depart - 0.2) / 0.55)
  const elance = doux((t - T.prise + 0.12) / 0.16) * (1 - doux((t - T.tour + 0.04) / 0.5))
  const enVol = doux((t - T.depart) / 0.2) * (1 - doux((t - T.prise) / 0.45))
  const plane = doux((t - T.pose) / 0.5)
  const saut = t > T.pose ? Math.exp(-(t - T.pose) * 5) * Math.sin((t - T.pose) * 13) : 0
  return {
    dy: 0.13 * (1 - lance) - 0.10 * lance * (1 - rattrape) + 0.05 * rattrape * enVol - 0.045 * elance
      + enVol * 0.006 * Math.sin(t * 31) + plane * 0.007 * Math.sin((t - T.gloire) * Math.PI) - 0.016 * saut,
    angle: enVol * (0.23 + 0.025 * Math.sin(t * 9)) - 0.05 * saut,
    zoom: 1 - 0.1 * enVol + 0.05 * elance + 0.03 * saut,
  }
}

/** Lumière de l'étoile, de 0 à 1 (elle respire une fois par seconde, comme celle qui éclaire Barza dans ses images). */
export function lumiereA(t: number): number {
  if (t < T.eclat) return 0
  const souffle = 0.86 + 0.14 * Math.cos((t - T.gloire) * 2 * Math.PI)
  return freine((t - T.eclat) / 0.35) * (t < T.gloire ? 1 : souffle)
}
