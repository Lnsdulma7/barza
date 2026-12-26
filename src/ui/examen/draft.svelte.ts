// Choix en cours dans l'assistant : gardés quand on revient en arrière, jetés à la fermeture.
import type { Level } from '../../engine/examen'

export const draft = $state<{ subjects: string[]; level: Level; levels: Record<string, Level>; date: string }>({ subjects: [], level: 1, levels: {}, date: '' })

export function resetDraft() {
  Object.assign(draft, { subjects: [], level: 1, levels: {}, date: '' })
}

/** Enregistre le niveau d'un sujet ; le premier sert aussi de niveau général. */
export function setSubjectLevel(subjectId: string, level: Level, first: boolean) {
  draft.levels[subjectId] = level
  if (first) draft.level = level
}
