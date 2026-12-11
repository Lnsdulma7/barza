// « Apprendre » d'Aujourd'hui (demande de Léo, 2026-12-11) : un clic lance directement un exercice de grammaire,
// puis un de conjugaison, sans passer par l'onglet Apprendre. Le fil est gardé le temps de l'onglet (sessionStorage)
// pour enchaîner grammaire → conjugaison → accueil.
import { loadGrammarContext } from '../../db/grammar-data'
import { recommendLesson } from '../../engine/grammar'
import { loadConjContext } from '../../db/conj-data'
import { duePairs, filterVerbs, type TenseId } from '../../engine/conj'
import { loadChemin } from '../../db/jour-data'
import { conjSession } from '../conj/state.svelte'
import { go } from '../router.svelte'

const FLOW = 'barza.aujourdhui.flow'
/** Tableaux de la conjugaison du jour. */
export const CONJ_TABLES = 3
const CONJ_TENSES: TenseId[] = ['prezent', 'perfectCompus', 'imperfect']

export const inFlow = () => sessionStorage.getItem(FLOW) === '1'
export const endFlow = () => sessionStorage.removeItem(FLOW)

/** Depuis l'accueil : grammaire si rien n'est fait, sinon conjugaison. */
export async function startApprendre() {
  sessionStorage.setItem(FLOW, '1')
  const c = await loadChemin()
  if (c.apprendre >= 1) await startConj()
  else await startGram()
}

/** Exercices de la leçon conseillée (rappel en 3 exercices si elle est à revoir). */
export async function startGram() {
  const c = await loadGrammarContext()
  const reco = recommendLesson(c.idx, c.progress, c.misses, c.profile?.placement?.level)
  const lesson = reco?.lesson ?? c.idx.lessons.find((l) => c.progress.get(l.id)?.state === 'acquise')
  if (!lesson) return startConj()
  const recall = ['arevoir', 'acquise'].includes(c.progress.get(lesson.id)?.state ?? '')
  go('apprendre', `grammaire/${recall ? 'rappel' : 'exercices'}/${encodeURIComponent(lesson.id)}`)
}

/** Tableaux à revoir s'il y en a, sinon tableaux des verbes fréquents. */
export async function startConj() {
  const c = await loadConjContext()
  const due = duePairs([...c.skills.values()], new Date())
  if (due.length) {
    conjSession.current = { mode: 'tableau', title: 'Aujourd’hui · à revoir', verbIds: [], tenses: [], length: Math.min(CONJ_TABLES, due.length), pairs: due.slice(0, CONJ_TABLES) }
  } else {
    const verbs = filterVerbs(c.verbs, 'frequents')
    if (!verbs.length) {
      endFlow()
      return go('apprendre', 'conjugaisons')
    }
    conjSession.current = { mode: 'tableau', title: 'Aujourd’hui · conjugaison', verbIds: verbs.map((v) => v.id), tenses: CONJ_TENSES, length: CONJ_TABLES }
  }
  go('apprendre', 'conjugaisons/session')
}
