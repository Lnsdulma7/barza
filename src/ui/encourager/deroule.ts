// Barza encourage, aux trois quarts d'une session (demande de Léo, 2026-12-23) : il arrive de la gauche en roulé-boulé,
// se tourne vers nous, nous encourage dans une bulle, puis bondit et repart en courant : toujours vers la droite.
// Tout dépend d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// Unité de longueur : celle du modèle 3D (Barza assis mesure un peu plus de 4 unités).
import { borne, doux, FPS, lecture } from '../film/temps'

export type Segment = 'roule' | 'voila' | 'allez' | 'scande' | 'bondit' | 'surplace' | 'file'
/** Pour chaque mouvement de Barza : sa première image et son nombre d'images. */
export type Segments = Record<Segment, readonly [number, number]>

export interface Deroule {
  /** Il atterrit sur les fesses, à la fin du roulé-boulé. */
  pose: number
  /** Il nous regarde : la bulle s'ouvre. */
  bulle: number
  /** Il bondit sur ses pattes : la bulle se ferme. */
  bond: number
  /** Il court sur place, puis file. */
  course: number
  depart: number
  /** Il est sorti de l'écran. */
  sorti: number
}

/** Instants où il touche le sol en roulant (voir `roule` dans encouragement/src/anim.py). */
export const CONTACTS = [0.11, 0.68]
/** Il court sur place pendant deux foulées. */
const FOULEES_SUR_PLACE = 2
const DUREE_SORTIE = 0.46
/** Demi-largeur de Barza en pleine course ou en plein roulé-boulé. */
const DEMI_BARZA = 2.5
/** Recul avant de filer, pour prendre son élan. */
const ELAN = 0.4
const LECTURE_MIN = 1.7

export function derouler(segments: Segments, texte: string): Deroule {
  const duree = (s: Segment) => segments[s][1] / FPS
  const pose = duree('roule')
  const bulle = pose + duree('voila')
  // Le bond part toujours de la fin d'une boucle, ailes levées : le mouvement ne saute pas.
  const boucles = Math.ceil((lecture(texte, LECTURE_MIN) - duree('allez')) / duree('scande'))
  const bond = bulle + duree('allez') + boucles * duree('scande')
  const course = bond + duree('bondit')
  const depart = course + FOULEES_SUR_PLACE * duree('surplace')
  return { pose, bulle, bond, course, depart, sorti: depart + DUREE_SORTIE }
}

/** Image de Barza à l'instant `t`. */
export function imageA(segments: Segments, d: Deroule, instant: number): number {
  // Un centième d'image d'avance : un instant qui tombe pile sur un changement donne la nouvelle image, malgré les arrondis.
  const t = instant + 0.01 / FPS
  const rang = (dt: number) => Math.floor(dt * FPS)
  const jouer = (s: Segment, dt: number) => segments[s][0] + borne(rang(dt), 0, segments[s][1] - 1)
  const boucler = (s: Segment, dt: number) => segments[s][0] + (rang(dt) % segments[s][1])
  if (t < d.pose) return jouer('roule', t)
  if (t < d.bulle) return jouer('voila', t - d.pose)
  if (t < d.bond) {
    const dt = t - d.bulle - segments.allez[1] / FPS
    return dt < 0 ? jouer('allez', t - d.bulle) : boucler('scande', dt)
  }
  if (t < d.course) return jouer('bondit', t - d.bond)
  return t < d.depart ? boucler('surplace', t - d.course) : boucler('file', t - d.depart)
}

/** Pose fixe, quand les animations sont réduites : l'aile levée, il encourage. */
export const imageFixe = (segments: Segments): number => segments.scande[0]

/** Position de Barza, en unités depuis le milieu de l'écran ; `demi` : demi-largeur de l'écran dans la même unité. */
export function positionA(d: Deroule, t: number, demi: number): number {
  const dehors = demi + DEMI_BARZA
  // Il roule encore un peu sur les fesses après avoir atterri.
  if (t < d.course) return -dehors * (1 - borne(t / (d.pose + 0.1))) ** 1.6
  if (t < d.depart) return -ELAN * doux((t - d.course) / (d.depart - d.course))
  return -ELAN + (dehors + ELAN) * borne((t - d.depart) / DUREE_SORTIE) ** 2
}
