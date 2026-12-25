// Déroulé de « Bienvenue dans Plus » : tout dépend d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// L'œuf de papier violet se fend de lumière (0,5 s), explose (1,92 s, l'éclat du son « Étoile ! »), Barza jaillit en boule,
// s'ouvre, descend se poser sur les nuages, saute, puis danse (boucle).
import { FPS } from '../../film/temps'

export type Segment = 'boule' | 'deplie' | 'gloire' | 'recoit' | 'saut' | 'danse'
/** Pour chaque mouvement de Barza : sa première image et son nombre d'images. */
export type Segments = Record<Segment, readonly [number, number]>

const { sin } = Math
export const borne = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
export const doux = (x: number) => { const k = borne(x); return k * k * (3 - 2 * k) }
export const freine = (x: number) => 1 - (1 - borne(x)) ** 3
export const melange = (a: number, b: number, k: number) => a + (b - a) * k

/** Instants clés, dans l'ordre. */
export const T = {
  /** L'œuf se fend et la lumière monte. */
  fend: 0.5,
  /** Explosion : éclair, onde de choc, Barza jaillit. */
  boum: 1.92,
  deplie: 2.38,
  gloire: 2.71,
  recoit: 3.71,
  sol: 3.9,
  saut: 4.13,
  danse: 4.88,
  titre: 4.3,
  texte: 4.75,
  bouton: 5.05,
} as const

/** Image de Barza à l'instant `t` (avant l'explosion, on montre la première). */
export function imageA(segments: Segments, t: number): number {
  const jouer = (s: Segment, dt: number) => segments[s][0] + borne(Math.floor(dt * FPS + 1e-6), 0, segments[s][1] - 1)
  if (t < T.deplie) return jouer('boule', t - T.boum)
  if (t < T.gloire) return jouer('deplie', t - T.deplie)
  if (t < T.recoit) return jouer('gloire', t - T.gloire)
  if (t < T.saut) return jouer('recoit', t - T.recoit)
  if (t < T.danse) return jouer('saut', t - T.saut)
  return segments.danse[0] + (Math.floor((t - T.danse) * FPS + 1e-6) % segments.danse[1])
}

/** Hauteur des pieds au-dessus des nuages, en unités du modèle. */
export function hauteurA(t: number): number {
  if (t < T.recoit) {
    return 1.15 + 0.75 * freine((t - T.boum) / 0.6) * (1 - doux((t - T.deplie) / 0.9)) + 0.45 * doux((t - T.deplie) / 1.2) + 0.08 * sin((t - T.gloire) * 5)
  }
  if (t < T.sol) return hauteurA(T.recoit - 1e-4) * (1 - ((t - T.recoit) / (T.sol - T.recoit)) ** 2)
  const arc = (debut: number, fin: number, haut: number) => {
    const k = (t - debut) / (fin - debut)
    return k > 0 && k < 1 ? 4 * haut * k * (1 - k) : 0
  }
  if (t < T.danse) return arc(T.saut + 0.05, T.danse - 0.09, 1.35)
  // Il danse : un petit rebond toutes les demi-secondes.
  const p = (t - T.danse) % 0.5
  return p > 0.07 && p < 0.47 ? 4 * 0.42 * ((p - 0.07) / 0.4) * (1 - (p - 0.07) / 0.4) : 0
}
