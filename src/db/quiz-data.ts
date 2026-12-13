// Quiz côté base locale : réglages de R5, tentatives, journal d'erreurs, effet sur les révisions.
import { addToReviews, DEFAULT_QUIZ_CONFIG, type Question, type QuizConfig, type Verdict } from '../engine/quiz'
import { cardId } from '../engine/srs'
import { boostField } from '../engine/piment'
import { db, DEFAULT_SETTINGS, type BarzaDB } from './db'
import { chrono } from '../engine/chrono'

export async function loadQuizConfig(base: BarzaDB = db): Promise<QuizConfig> {
  const s = await base.settings.get('me')
  return { ...DEFAULT_QUIZ_CONFIG, ...s?.quiz }
}

export async function saveQuizConfig(quiz: QuizConfig, base: BarzaDB = db) {
  const s = await base.settings.get('me')
  await base.settings.put({ ...DEFAULT_SETTINGS, ...s, quiz })
}

/**
 * Enregistre une réponse : tentative (statistiques), journal d'erreurs si faux ou presque,
 * et, en cas d'erreur, la carte RO→FR part d'office en révision (décision du 2026-12-10) :
 * déjà apprise, elle redevient due ; nouvelle, elle passe en tête des nouvelles. Une carte
 * suspendue le reste. Renvoie `true` si la carte est (ou était déjà) dans les révisions.
 */
export async function recordQuizAnswer(q: Question, verdict: Verdict, answer: string, now = new Date(), base: BarzaDB = db, ms = chrono.take()): Promise<boolean> {
  let queued = false
  await base.transaction('rw', [base.attempts, base.errors, base.cards], async () => {
    await base.attempts.add({ itemId: q.itemId, exercise: q.kind, correct: verdict !== 'faux', answer, verdict, expected: q.answer, at: now, ms, ...boostField(verdict) })
    if (verdict !== 'juste') {
      const id = `${q.itemId}|${q.kind}${verdict === 'presque' ? '|diacritiques' : ''}`
      const prev = await base.errors.get(id)
      await base.errors.put({ id, itemId: q.itemId, kind: verdict === 'presque' ? 'diacritiques' : q.kind, count: (prev?.count ?? 0) + 1, lastAt: now, note: answer || undefined })
    }
    if (verdict === 'faux') {
      const card = await base.cards.get(cardId(q.itemId, 'ro-fr'))
      if (card && !card.suspended) {
        await base.cards.put(addToReviews(card, now))
        queued = true
      }
    }
  })
  return queued
}

/** Bouton « Ajouter aux révisions » de la correction (S2). */
export async function addItemToReviews(itemId: string, now = new Date(), base: BarzaDB = db) {
  const card = await base.cards.get(cardId(itemId, 'ro-fr'))
  if (!card) return false
  await base.cards.put({ ...addToReviews(card, now), suspended: false })
  return true
}
