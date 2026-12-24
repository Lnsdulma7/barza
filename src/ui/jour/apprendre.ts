// « Apprendre » d'Aujourd'hui (demande de Léo, 2026-12-11) : un clic lance directement un exercice de grammaire,
// puis un de conjugaison, sans passer par l'onglet Apprendre. Le fil est gardé le temps de l'onglet (sessionStorage)
// pour enchaîner grammaire → conjugaison → accueil.
import { t } from '../../i18n'
import { getTargetLang } from '../../engine/langs'
import { placementFor } from '../../engine/placement'
import { loadGrammarContext } from '../../db/grammar-data'
import { recommendLesson } from '../../engine/grammar'
import { loadConjContext } from '../../db/conj-data'
import { duePairs, filterVerbs, type TenseId } from '../../engine/conj'
import { loadChemin } from '../../db/jour-data'
import { conjSession } from '../conj/state.svelte'
import { go } from '../router.svelte'
import { nextMarcheOf } from '../../db/marches-data'

const FLOW = 'barza.aujourdhui.flow'
/** Tableaux de la conjugaison du jour. */
export const CONJ_TABLES = 3
const CONJ_TENSES: TenseId[] = ['prezent', 'perfectCompus', 'imperfect']

export const inFlow = () => sessionStorage.getItem(FLOW) === '1'
export const endFlow = () => sessionStorage.removeItem(FLOW)

/** Depuis l'accueil : grammaire pas à pas si rien n'est fait, sinon conjugaison pas à pas (lot 19). */
export async function startApprendre() {
  sessionStorage.setItem(FLOW, '1')
  const c = await loadChemin()
  if (c.apprendre >= 1) await startConj()
  else await startGram()
}

/** Prochaine marche de grammaire (une notion en petits pas, avec Barza). */
export async function startGram() {
  const m = await nextMarcheOf('gram')
  go('accueil', `marche/${m.id}`)
}

/** Prochaine marche de conjugaison. */
export async function startConj() {
  const m = await nextMarcheOf('conj')
  go('accueil', `marche/${m.id}`)
}

/** Ancienne façon de faire (leçon conseillée + tableaux), gardée pour « Refaire une leçon entière ». */
export async function startGramLecon() {
  const c = await loadGrammarContext()
  const reco = recommendLesson(c.idx, c.progress, c.misses, placementFor(c.profile, getTargetLang())?.level)
  const lesson = reco?.lesson ?? c.idx.lessons.find((l) => c.progress.get(l.id)?.state === 'acquise')
  if (!lesson) return startConj()
  const recall = ['arevoir', 'acquise'].includes(c.progress.get(lesson.id)?.state ?? '')
  go('apprendre', `grammaire/${recall ? 'rappel' : 'exercices'}/${encodeURIComponent(lesson.id)}`)
}

/** Tableaux à revoir s'il y en a, sinon tableaux des verbes fréquents (ancienne façon, depuis l'onglet Apprendre). */
export async function startConjTableaux() {
  const c = await loadConjContext()
  const due = duePairs([...c.skills.values()], new Date())
  if (due.length) {
    conjSession.current = { mode: 'tableau', title: t('titresSeance.jourARevoir'), verbIds: [], tenses: [], length: Math.min(CONJ_TABLES, due.length), pairs: due.slice(0, CONJ_TABLES) }
  } else {
    const verbs = filterVerbs(c.verbs, 'frequents')
    if (!verbs.length) {
      endFlow()
      return go('apprendre', 'conjugaisons')
    }
    conjSession.current = { mode: 'tableau', title: t('titresSeance.jourConjugaison'), verbIds: verbs.map((v) => v.id), tenses: CONJ_TENSES, length: CONJ_TABLES }
  }
  go('apprendre', 'conjugaisons/session')
}
