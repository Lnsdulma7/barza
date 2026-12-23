// Petits outils des scènes en images (intro, encouragement) : tout y dépend d'une horloge `t`, en secondes.

/** Images par seconde des scènes calculées dans Blender. */
export const FPS = 24

export const borne = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x))
/** Départ et arrivée en douceur, de 0 à 1. */
export const doux = (x: number) => { const k = borne(x); return k * k * (3 - 2 * k) }
/** Apparition avec un petit dépassement, de 0 à 1. */
export const pop = (x: number) => { const k = borne(x); return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 }

/** Temps de lecture d'une bulle : il suit la longueur du texte, donc celle de la traduction. */
export const lecture = (texte: string, min: number) => Math.max(min, 0.45 + texte.length * 0.042)
