// Ce que partagent les scènes où Barza encourage (EncouragementPage.svelte) : chacune décrit ses images, ses dessins, sa bulle
// et ses sons en fonction d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// Unité de longueur : celle du modèle 3D. Repère : x depuis le milieu de l'écran, y depuis le sol, vers le bas (en l'air : négatif).
import type { Motif, SfxEvent } from '../../engine/sfx-motifs'
import type { Point } from '../film/papier'
import { borne, FPS } from '../film/temps'

/** Pour chaque mouvement : sa première image et son nombre d'images. */
export type Segments<Nom extends string> = Record<Nom, readonly [number, number]>

/** Où et comment poser une image : déplacement, rotation et inclinaison en degrés, étirement en largeur. */
export interface Pose { x: number; y?: number; angle?: number; penche?: number; etire?: number }

/** Une suite d'images qui bouge d'un bloc (Barza, le drapeau). */
export interface Calque {
  /** Côté de l'image à l'écran, et sa définition en pixels. */
  cote: number
  pixels: number
  /** Milieu de l'image quand la pose est nulle. */
  milieu: Point
  /** Point autour duquel l'image tourne et s'étire (CSS, dans l'image). */
  pivot: string
  image: (t: number) => number
  pose: (t: number, demi: number) => Pose
}

export interface Son { a: number; motif: Motif | SfxEvent }

export interface Scene {
  charger: () => Promise<Blob[]>
  /** Images décodées gardées en mémoire : au moins la plus longue boucle et l'avance. */
  gardees: number
  /** Du fond vers l'avant. */
  calques: readonly Calque[]
  /** Dessins SVG derrière et devant les images ; `demi` : demi-largeur de l'écran. */
  dessous: (t: number, demi: number) => string
  dessus?: (t: number, demi: number) => string
  bulle: {
    texte: string
    ouvre: number
    /** Absent : la bulle reste. */
    ferme?: number
    /** Bord de la bulle le plus proche de Barza. */
    y: number
    /** La bulle est sous Barza, sa pointe vers le haut. */
    dessous?: boolean
    /** Décalage de la pointe depuis le milieu de la bulle. */
    pointe: number
  }
  sons: readonly Son[]
  /** Plus rien ne bouge ensuite : le téléphone se repose. */
  repos: number
  /** Instant montré quand les animations sont réduites. */
  fixe: number
}

/** Un mouvement joué une fois (il garde sa dernière image) ou en boucle, à partir de `debut`. */
export interface Mouvement<Nom extends string> { nom: Nom; debut: number; boucle?: boolean }

/** Image à l'instant `t` d'une suite de mouvements, dans l'ordre. */
export function lireImages<Nom extends string>(segments: Segments<Nom>, suite: readonly Mouvement<Nom>[]) {
  return (instant: number): number => {
    // Un centième d'image d'avance : un instant qui tombe pile sur un changement donne la nouvelle image, malgré les arrondis.
    const t = instant + 0.01 / FPS
    const { nom, debut, boucle } = suite.findLast((m) => t >= m.debut) ?? suite[0]
    const [premiere, nombre] = segments[nom]
    const rang = Math.floor(Math.max(0, t - debut) * FPS)
    return premiere + (boucle ? rang % nombre : borne(rang, 0, nombre - 1))
  }
}

/** Nombre de boucles entières pour durer au moins `duree`. */
export const boucles = (duree: number, boucle: number) => Math.max(1, Math.ceil(duree / boucle))
