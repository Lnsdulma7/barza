// Lance l'exercice proposé par une suggestion (« Relever le défi »).
import { t } from '../../i18n'
import { loadConjContext } from '../../db/conj-data'
import { pickTables, TENSE_BY_ID, type TenseId } from '../../engine/conj'
import { seededRng } from '../../engine/quiz'
import type { Signal } from '../../engine/suggestions'
import { conjSession } from '../conj/state.svelte'
import { practice } from '../practice.svelte'
import { go } from '../router.svelte'

export async function lancer(s: Signal): Promise<void> {
  if (s.cat === 'gram' && s.arg) return go('apprendre', `grammaire/rappel/${encodeURIComponent(s.arg)}`)
  if (s.cat === 'conj' && s.arg && s.arg in TENSE_BY_ID) {
    const t = s.arg as TenseId
    const c = await loadConjContext()
    const pairs = pickTables({ verbs: c.verbs, tenses: [t], count: 5, skills: c.skills, now: new Date(), rng: seededRng(Date.now()) })
    conjSession.current = { mode: 'tableau', title: TENSE_BY_ID[t].label, verbIds: [], tenses: [t], length: pairs.length, pairs }
    return go('apprendre', 'conjugaisons/session')
  }
  if (s.cat === 'quiz' && s.ids?.length) {
    practice.current = { title: t('titresSeance.quizDe', { label: s.label ?? t('titresSeance.motsARevoir') }), itemIds: s.ids, kinds: [] }
    return go('reviser', 'quiz')
  }
  go('lire')
}
