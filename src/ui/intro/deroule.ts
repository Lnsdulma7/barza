// Déroulé de la scène d'intro : tout dépend d'une seule horloge `t` (secondes). Fonctions pures, sans affichage.
// Chute, choc, douleur, surprise, puis quatre bulles ; toucher l'écran fait avancer l'horloge à la bulle suivante.

export const FPS = 24

export type Segment = 'chute' | 'choc' | 'mal' | 'vu' | 'salut' | 'coucou' | 'frere' | 'cligne' | 'explique' | 'parle' | 'cil' | 'joie' | 'ravi'
/** Pour chaque mouvement de Barza : sa première image et son nombre d'images. */
export type Segments = Record<Segment, readonly [number, number]>
export type Bulles = readonly [string, string, string, string]

export interface Deroule {
  /** Barza apparaît en haut, touche le sol, a mal, puis nous voit. */
  chute: number
  choc: number
  douleur: number
  surprise: number
  /** Début de chaque bulle. */
  bulles: readonly [number, number, number, number]
  /** Le bouton apparaît. */
  bouton: number
}

const CHUTE = 0.12
const DUREE_CHUTE = 0.42
/** Temps minimal de chaque bulle avant la suivante (la quatrième reste). */
const LECTURE_MIN = [1.5, 2.1, 2.4]

export const borne = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
/** Départ et arrivée en douceur, de 0 à 1. */
export const doux = (x: number) => { const k = borne(x); return k * k * (3 - 2 * k) }
/** Apparition avec un petit dépassement, de 0 à 1. */
export const pop = (x: number) => { const k = borne(x); return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 }

/** Temps de lecture d'une bulle : il suit la longueur du texte, donc celle de la traduction. */
const lecture = (texte: string, min: number) => Math.max(min, 0.45 + texte.length * 0.042)

export function derouler(segments: Segments, textes: Bulles): Deroule {
  const duree = (s: Segment) => segments[s][1] / FPS
  const choc = CHUTE + DUREE_CHUTE
  const douleur = choc + duree('choc')
  const surprise = douleur + duree('mal')
  const b1 = surprise + duree('vu')
  const b2 = b1 + lecture(textes[0], LECTURE_MIN[0])
  const b3 = b2 + lecture(textes[1], LECTURE_MIN[1])
  const b4 = b3 + lecture(textes[2], LECTURE_MIN[2])
  return { chute: CHUTE, choc, douleur, surprise, bulles: [b1, b2, b3, b4], bouton: b4 + 0.45 }
}

/** Numéro de la bulle ouverte (1 à 4), ou 0 avant la première. */
export function bulleOuverte(d: Deroule, t: number): number {
  return d.bulles.filter((debut) => t >= debut).length
}

/** Début de la bulle suivante, ou `undefined` si la dernière est ouverte. */
export function bulleSuivante(d: Deroule, t: number): number | undefined {
  return d.bulles.find((debut) => debut > t + 0.05)
}

/** Image de Barza à l'instant `t`. */
export function imageA(segments: Segments, d: Deroule, t: number): number {
  const duree = (s: Segment) => segments[s][1] / FPS
  const jouer = (s: Segment, dt: number) => segments[s][0] + borne(Math.floor(dt * FPS), 0, segments[s][1] - 1)
  const boucler = (s: Segment, dt: number) => segments[s][0] + (Math.floor(dt * FPS) % segments[s][1])
  const [b1, b2, b3, b4] = d.bulles

  if (t < d.choc) return jouer('chute', t - d.chute)
  if (t < d.douleur) return jouer('choc', t - d.choc)
  if (t < d.surprise) return jouer('mal', t - d.douleur)
  if (t < b1) return jouer('vu', t - d.surprise)
  if (t < b2) {
    const dt = t - b1
    return dt < duree('salut') ? jouer('salut', dt) : boucler('coucou', dt - duree('salut'))
  }
  if (t < b3) {
    // Le regard triste tient la pose, avec un battement de paupières.
    const dt = t - b2
    return dt < 1.25 ? jouer('frere', dt) : jouer('cligne', dt - 1.25)
  }
  if (t < b4) {
    const dt = t - b3 - duree('explique')
    if (dt < 0) return jouer('explique', t - b3)
    // Il parle, et cligne des yeux toutes les deux boucles.
    const cycle = 2 * duree('parle') + duree('cil')
    const reste = dt % cycle
    return reste < 2 * duree('parle') ? boucler('parle', reste) : jouer('cil', reste - 2 * duree('parle'))
  }
  const dt = t - b4
  return dt < duree('joie') ? jouer('joie', dt) : boucler('ravi', dt - duree('joie'))
}

/** Pose fixe de Barza pour chaque bulle, quand les animations sont réduites. */
export function imageFixe(segments: Segments, bulle: number): number {
  const s = (['salut', 'frere', 'explique', 'joie'] as const)[borne(bulle, 1, 4) - 1]
  return segments[s][0] + segments[s][1] - 1
}

/** Hauteur de Barza au-dessus du sol, en fraction de sa taille : la chute, les rebonds, le sursaut et le saut de joie. */
export function hauteurA(d: Deroule, t: number): number {
  if (t < d.choc) return 1.75 * (1 - borne((t - d.chute) / DUREE_CHUTE) ** 1.45)
  const saut = (debut: number, duree: number, haut: number) => {
    const x = (t - debut) / duree
    return x > 0 && x < 1 ? haut * 4 * x * (1 - x) : 0
  }
  return saut(d.choc + 0.07, 0.27, 0.17) + saut(d.choc + 0.4, 0.14, 0.045) + saut(d.surprise + 0.16, 0.2, 0.035) + saut(d.bulles[3] + 0.14, 0.24, 0.05)
}
