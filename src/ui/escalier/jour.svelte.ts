// Marches de l'escalier cochées aujourd'hui quand aucune donnée ne le dit (quiz lancé, verbe du jour écouté…),
// et leçon du jour de la Grammaire. Gardé dans le navigateur, remis à zéro chaque jour.
import { localDay } from '../../engine/reminders'
import type { LessonLock } from '../../engine/escalier'

const KEY = 'barza.escalier'

interface Saved { day: string; done: string[]; lesson?: LessonLock }

function read(): Saved {
  const today = localDay(new Date())
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (s && s.day === today) return { ...s, done: s.done ?? [] }
    return { day: today, done: [], lesson: s?.lesson }
  } catch {
    return { day: today, done: [] }
  }
}

export const escalier = $state<Saved>(read())

function save() {
  try { localStorage.setItem(KEY, JSON.stringify($state.snapshot(escalier))) } catch { /* stockage indisponible */ }
}

/** Remet l'état à jour si le jour a changé depuis l'ouverture. */
function fresh() {
  const today = localDay(new Date())
  if (escalier.day !== today) {
    escalier.day = today
    escalier.done = []
  }
}

export function isMarked(key: string): boolean {
  fresh()
  return escalier.done.includes(key)
}

export function mark(key: string) {
  fresh()
  if (!escalier.done.includes(key)) escalier.done = [...escalier.done, key]
  save()
}

export function today(): string {
  fresh()
  return escalier.day
}

export function lockLesson(id: string | undefined) {
  fresh()
  escalier.lesson = id ? { day: escalier.day, id } : undefined
  save()
}

/** Anneau x/n affiché dans l'en-tête d'Apprendre, tenu par le côté affiché (Grammaire ou Conjugaisons). */
export const anneau = $state({ k: 0, n: 0, sub: '' })
