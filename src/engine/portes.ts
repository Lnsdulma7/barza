// Apprendre en « deux portes » (choisi par Léo le 2026-12-25) : Grammaire et Conjugaison, chacune avec sa page.
// Logique pure, testée dans tests/portes.test.ts.
import type { LessonState } from './grammar'
import type { VerbItem } from './content-types'
import { conjSkillId, hasTense, TENSES, type TenseId } from './conj'
import { isMastered, type Skill } from './skills'

export type LessonStep = 'lecon' | 'exercices' | 'rappel'

/** Où mène le bouton de la porte Grammaire : lire la leçon, continuer les exercices, ou le rappel d'une leçon acquise à revoir. */
export function nextLessonStep(state: LessonState): LessonStep {
  if (state === 'nouvelle') return 'lecon'
  if (state === 'arevoir') return 'rappel'
  return 'exercices'
}

/** Verbes dont le présent est maîtrisé (« solides »). */
export function solidVerbs(verbs: VerbItem[], skills: Map<string, Skill>): number {
  return verbs.filter((v) => isMastered(skills.get(conjSkillId(v.id, 'prezent')))).length
}

/** Verbes qui ont ce temps, et parmi eux ceux dont le couple verbe + temps est maîtrisé. */
export function tenseProgress(verbs: VerbItem[], skills: Map<string, Skill>, tense: TenseId): { done: number; total: number } {
  const have = verbs.filter((v) => hasTense(v, tense))
  return { done: have.filter((v) => isMastered(skills.get(conjSkillId(v.id, tense)))).length, total: have.length }
}

/** Les 7 temps de base (les temps avancés B2 / C1 restent dans leur page). */
export const CORE_TENSES: TenseId[] = TENSES.slice(0, 7).map((t) => t.id)
