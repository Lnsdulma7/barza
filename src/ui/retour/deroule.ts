// Déroulé de la scène « Le retour » : tout dépend d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// Barza, assis de dos, nous entend, se retourne, pivote d'un bond, dit deux bulles, puis montre les mots à revoir.
import { borne, doux, FPS, lecture } from '../film/temps'

export type SegmentRetour = 'attend' | 'entend' | 'tourne' | 'pivote' | 'ravi' | 'doux' | 'parle' | 'montre' | 'calme'
/** Pour chaque mouvement de Barza : sa première image et son nombre d'images. */
export type SegmentsRetour = Record<SegmentRetour, readonly [number, number]>
export type BullesRetour = readonly [string, string]

export interface DerouleRetour {
  /** Barza se fige, tourne la tête, puis pivote vers nous. */
  entend: number
  tourne: number
  pivote: number
  /** Début de chaque bulle. */
  bulles: readonly [number, number]
  /** La liste des mots se déplie, une étiquette à la fois. */
  liste: number
  /** Le bouton apparaît. */
  bouton: number
}

/** Temps minimal de la première bulle avant la suite. */
const LECTURE_MIN = 1.5
/** Après le début de la liste : attente, écart entre deux mots, durée du dépliage d'une étiquette (la musique s'y cale). */
export const RETARD_LISTE = 0.45
export const ECART_MOTS = 0.13
export const DEPLIAGE = 0.42

export function deroulerRetour(segments: SegmentsRetour, textes: BullesRetour, mots: number): DerouleRetour {
  const duree = (s: SegmentRetour) => segments[s][1] / FPS
  const entend = duree('attend')
  const tourne = entend + duree('entend')
  const pivote = tourne + duree('tourne')
  // La bulle s'ouvre quand il retombe face à nous.
  const pose = pivote + duree('pivote')
  const b1 = pose - 0.12
  // Chaque mouvement va à son terme avant le suivant (un battement d'ailes = une demi-boucle) : aucun à-coup.
  const battement = duree('ravi') / 2
  const b2 = pose + Math.ceil((lecture(textes[0], LECTURE_MIN) - 0.12) / battement) * battement
  // La deuxième bulle reste affichée au-dessus de la liste : inutile d'attendre qu'elle soit lue en entier.
  const liste = b2 + duree('doux') + duree('parle')
  return { entend, tourne, pivote, bulles: [b1, b2], liste, bouton: liste + RETARD_LISTE + Math.max(0, mots - 1) * ECART_MOTS + 0.5 }
}

/** Numéro de la bulle ouverte (1 ou 2), ou 0 avant la première. */
export function bulleRetour(d: DerouleRetour, t: number): number {
  return d.bulles.filter((debut) => t >= debut).length
}

/** Où mène un toucher : le demi-tour, la bulle suivante, la liste, ou rien quand tout est là. */
export function etapeSuivante(d: DerouleRetour, t: number): number | undefined {
  return [d.pivote, ...d.bulles, d.liste].find((debut) => debut > t)
}

/** Dépliage du i-ième mot, de 0 à 1. */
export const depliage = (d: DerouleRetour, t: number, i: number) => borne((t - d.liste - RETARD_LISTE - i * ECART_MOTS) / DEPLIAGE)

/** Passage de la scène en grand à la scène au-dessus de la liste, de 0 à 1. */
export const placement = (d: DerouleRetour, t: number) => doux((t - d.liste) / 0.55)

/** Image de Barza à l'instant `t`. */
export function imageRetour(segments: SegmentsRetour, d: DerouleRetour, t: number): number {
  const duree = (s: SegmentRetour) => segments[s][1] / FPS
  const jouer = (s: SegmentRetour, dt: number) => segments[s][0] + borne(Math.floor(dt * FPS), 0, segments[s][1] - 1)
  const boucler = (s: SegmentRetour, dt: number) => segments[s][0] + (Math.floor(dt * FPS) % segments[s][1])
  const [, b2] = d.bulles
  if (t < d.entend) return jouer('attend', t)
  if (t < d.tourne) return jouer('entend', t - d.entend)
  if (t < d.pivote) return jouer('tourne', t - d.tourne)
  if (t < b2) {
    const dt = t - d.pivote
    return dt < duree('pivote') ? jouer('pivote', dt) : boucler('ravi', dt - duree('pivote'))
  }
  if (t < d.liste) {
    const dt = t - b2
    return dt < duree('doux') ? jouer('doux', dt) : boucler('parle', dt - duree('doux'))
  }
  const dt = t - d.liste
  return dt < duree('montre') ? jouer('montre', dt) : boucler('calme', dt - duree('montre'))
}

/** Pose fixe de Barza quand les animations sont réduites. */
export function imageFixeRetour(segments: SegmentsRetour, d: DerouleRetour, t: number): number {
  return segments[t < d.bulles[1] ? 'ravi' : 'calme'][0]
}

/** Hauteur de Barza au-dessus du sol, en fraction de sa taille : le sursaut, puis le bond du demi-tour. */
export function hauteurRetour(d: DerouleRetour, t: number): number {
  const saut = (debut: number, duree: number, haut: number) => {
    const x = (t - debut) / duree
    return x > 0 && x < 1 ? haut * 4 * x * (1 - x) : 0
  }
  return saut(d.entend + 0.02, 0.18, 0.02) + saut(d.tourne + 0.52, 0.2, 0.03) + saut(d.pivote + 0.14, 0.32, 0.12)
}

/** Part de l'ombre « de face » par rapport à l'ombre « de dos », pendant le demi-tour. */
export const demiTour = (d: DerouleRetour, t: number) => doux((t - d.pivote - 0.18) / 0.22)
