// « S'entraîner dessus » : ouvre l'exercice qui travaille un groupe d'erreurs (Journal d'erreurs, Ma progression).
import type { TenseId } from '../../engine/conj'
import type { ErrorGroup } from '../../engine/progress'
import { conjSession } from '../conj/state.svelte'
import { practice } from '../practice.svelte'
import { go } from '../router.svelte'

export function train(g: ErrorGroup) {
  if (g.lessonId) return go('apprendre', `grammaire/exercices/${encodeURIComponent(g.lessonId)}`)
  if (g.id.startsWith('conj:')) {
    // Tableaux des verbes ratés à ce temps (au plus 10).
    const tense = g.id.slice(5) as TenseId
    const verbIds = g.itemIds.slice(0, 10)
    conjSession.current = { mode: 'tableau', title: g.label, verbIds, tenses: [tense], length: verbIds.length, pairs: verbIds.map((verbId) => ({ verbId, tense })) }
    return go('apprendre', 'conjugaisons/session')
  }
  practice.current = { title: g.label, itemIds: [...g.itemIds], kinds: [...g.kinds] }
  go('reviser', 'quiz')
}
