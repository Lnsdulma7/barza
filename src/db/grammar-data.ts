// Grammaire côté base locale : lecture des leçons et de leur état, enregistrement des réponses.
// Pas d'attente de `packsReady` (voir cards-data.ts) : la requête reste suivie par liveQuery.
import { GRAM_ATTEMPT, indexGrammar, latestByExercise, lessonProgress, recentMisses, type GramQuestion, type LessonProgress } from '../engine/grammar'
import { indexItems } from '../engine/packs'
import type { Verdict } from '../engine/quiz'
import { db, DEFAULT_PROFILE, type BarzaDB } from './db'

const RECENT_DAYS = 30

export async function loadGrammarContext(now = new Date(), base: BarzaDB = db) {
  const [packs, attempts, profile] = await Promise.all([
    base.packs.toArray(),
    base.attempts.where('itemId').startsWith('ex.').toArray(),
    base.profile.get('me'),
  ])
  const data = packs.map((p) => p.data)
  const idx = indexGrammar(data)
  const latest = latestByExercise(attempts)
  const progress = new Map<string, LessonProgress>(idx.lessons.map((l) => [l.id, lessonProgress(l, latest)]))
  const since = new Date(now.getTime() - RECENT_DAYS * 86_400_000)
  return {
    idx,
    progress,
    misses: recentMisses(attempts, idx, since),
    /** Vocabulaire des packs, pour les mots touchables des exemples. */
    vocab: indexItems(data),
    profile: { ...DEFAULT_PROFILE, ...profile },
  }
}

export type GrammarContext = Awaited<ReturnType<typeof loadGrammarContext>>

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
