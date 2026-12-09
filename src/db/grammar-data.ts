// Grammaire côté base locale : lecture des leçons et de leur état, enregistrement des réponses,
// carte de rappel espacé de chaque leçon (table `skills`, kind « lecon »).
// Pas d'attente de `packsReady` (voir cards-data.ts) : la requête reste suivie par liveQuery.
import {
  GRAM_ATTEMPT, indexGrammar, latestByExercise, lessonGrade, lessonProgress, recentMisses, shouldGradeLesson,
  type GramQuestion, type LessonProgress,
} from '../engine/grammar'
import { indexItems } from '../engine/packs'
import type { Verdict } from '../engine/quiz'
import { isSkillDue, newSkill, reviewSkill, skillId, type Skill } from '../engine/skills'
import { makeScheduler } from '../engine/srs'
import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, type BarzaDB } from './db'

const RECENT_DAYS = 30

export async function loadGrammarContext(now = new Date(), base: BarzaDB = db) {
  const [packs, attempts, profile, skills] = await Promise.all([
    base.packs.toArray(),
    base.attempts.where('itemId').startsWith('ex.').toArray(),
    base.profile.get('me'),
    base.skills.where('kind').equals('lecon').toArray(),
  ])
  const data = packs.map((p) => p.data)
  const idx = indexGrammar(data)
  const latest = latestByExercise(attempts)
  const skillByLesson = new Map<string, Skill>(skills.map((s) => [s.ref, s]))
  const progress = new Map<string, LessonProgress>(
    idx.lessons.map((l) => {
      const sk = skillByLesson.get(l.id)
      return [l.id, lessonProgress(l, latest, !!sk && isSkillDue(sk, now))]
    }),
  )
  const since = new Date(now.getTime() - RECENT_DAYS * 86_400_000)
  return {
    idx,
    progress,
    skills: skillByLesson,
    /** Leçons dont le rappel est dû, dans l'ordre des packs. */
    dueLessons: idx.lessons.filter((l) => progress.get(l.id)?.state === 'arevoir'),
    misses: recentMisses(attempts, idx, since),
    /** Vocabulaire des packs, pour les mots touchables des exemples. */
    vocab: indexItems(data),
    profile: { ...DEFAULT_PROFILE, ...profile },
  }
}

export type GrammarContext = Awaited<ReturnType<typeof loadGrammarContext>>

/** Nombre de leçons à revoir (onglet Réviser), sans charger les packs. */
export async function countDueLessons(now = new Date(), base: BarzaDB = db): Promise<number> {
  const skills = await base.skills.where('kind').equals('lecon').toArray()
  return skills.filter((s) => isSkillDue(s, now)).length
}

/** Enregistre une réponse d'exercice : tentative (état de la leçon, statistiques) et journal d'erreurs si raté. */
export async function recordGramAnswer(q: GramQuestion, verdict: Verdict, answer: string, now = new Date(), base: BarzaDB = db) {
  const exercise = GRAM_ATTEMPT + q.kind
  await base.transaction('rw', [base.attempts, base.errors], async () => {
    await base.attempts.add({ itemId: q.exerciseId, exercise, correct: verdict !== 'faux', answer, verdict, expected: q.answer, at: now })
    if (verdict !== 'juste') {
      const id = `${q.exerciseId}|${exercise}${verdict === 'presque' ? '|diacritiques' : ''}`
      const prev = await base.errors.get(id)
      await base.errors.put({ id, itemId: q.exerciseId, kind: verdict === 'presque' ? 'diacritiques' : exercise, count: (prev?.count ?? 0) + 1, lastAt: now, note: answer || undefined })
    }
  })
}

/**
 * Fin d'une série (leçon complète ou rappel) : note la carte FSRS de la leçon d'après la réussite
 * au premier essai. La carte est créée à la première acquisition (≥ 80 %). Renvoie la carte notée, s'il y en a une.
 */
export async function recordLessonResult(lessonId: string, rate: number, now = new Date(), base: BarzaDB = db): Promise<Skill | undefined> {
  return base.transaction('rw', [base.skills, base.settings], async () => {
    const id = skillId('lecon', lessonId)
    const prev = await base.skills.get(id)
    if (!shouldGradeLesson(!!prev, rate)) return undefined
    const settings = { ...DEFAULT_SETTINGS, ...(await base.settings.get('me')) }
    const next = reviewSkill(prev ?? newSkill('lecon', lessonId, now), lessonGrade(rate), now, makeScheduler(settings.retention))
    await base.skills.put(next)
    return next
  })
}
