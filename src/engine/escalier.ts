// « L'escalier » (refonte Réviser / Apprendre, choisie par Léo le 2026-12-19) :
// chaque page montre 3 marches numérotées ; seule la marche du moment est dépliée, avec son bouton.

/** Marche du moment : la première qui n'est pas faite ; `done.length` quand tout est fait. */
export function currentStep(done: boolean[]): number {
  const i = done.findIndex((d) => !d)
  return i === -1 ? done.length : i
}

/** Nombre de marches faites. */
export function stepsDone(done: boolean[]): number {
  return done.filter(Boolean).length
}

/** Leçon du jour gardée en mémoire : `id` de la leçon choisie le jour `day` (AAAA-MM-JJ). */
export interface LessonLock { day: string; id: string }

/**
 * Leçon du jour : la leçon choisie plus tôt dans la journée reste en place (pour que ses 3 marches
 * puissent toutes se cocher, même une fois la leçon acquise), sinon la leçon conseillée.
 * Un verrou d'un autre jour, ou sur une leçon disparue, est ignoré.
 */
export function lessonOfDay(lock: LessonLock | undefined, today: string, recoId: string | undefined, known: (id: string) => boolean): string | undefined {
  if (lock && lock.day === today && known(lock.id)) return lock.id
  return recoId
}

/** Durée estimée d'une révision de cartes (≈ 25 s par carte), en minutes, au moins 1. */
export function cardsMinutes(n: number): number {
  return Math.max(1, Math.round((n * 25) / 60))
}

/** Minutes pour revoir `n` leçons (3 exercices chacune) et `n` temps de verbes (un tableau chacun). */
const LECON_MIN = 2
const VERBE_MIN = 1

/**
 * Ce qu'il y a à revoir aujourd'hui : mots dus, leçons dues, temps de verbes dus, et la durée estimée de l'ensemble.
 * Une seule définition, pour que l'accueil et la page Réviser annoncent les mêmes chiffres.
 */
export function reviewTotals(words: number, lessons: number, verbs: number): { total: number; minutes: number } {
  const total = words + lessons + verbs
  if (total === 0) return { total: 0, minutes: 0 }
  return { total, minutes: Math.max(1, Math.round((words * 25) / 60 + lessons * LECON_MIN + verbs * VERBE_MIN)) }
}
