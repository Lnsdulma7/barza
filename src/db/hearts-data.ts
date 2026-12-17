// Cœurs (v0.13) côté base : état dans `profile.hearts` (pas de nouvelle version Dexie ni de sauvegarde).
// Les révisions FSRS ne coûtent jamais de cœur (VALIDÉ par Léo) : seuls quiz, grammaire, conjugaisons et boss appellent loseHeart.
import { add, bonusAvailable, bonusWin, initial, lose, minigameAvailable, minigameWin, recoveryAttempt, regen, type HeartsState } from '../engine/hearts'
import { buildQuiz, DEFAULT_QUIZ_CONFIG, shuffle, seededRng, addToReviews, type Question, type Verdict } from '../engine/quiz'
import { dayKey } from '../engine/xp'
import { markInvite } from '../engine/invite'
import type { CardItem } from '../engine/packs'
import { cardId } from '../engine/srs'
import { db, type BarzaDB } from './db'

export async function readHearts(now = Date.now(), base: BarzaDB = db): Promise<HeartsState> {
  const p = await base.profile.get('me')
  return regen(p?.hearts ?? initial(now), now)
}

async function update(fn: (s: HeartsState) => HeartsState, now: number, base: BarzaDB): Promise<HeartsState> {
  return base.transaction('rw', base.profile, async () => {
    const p = await base.profile.get('me')
    const next = fn(regen(p?.hearts ?? initial(now), now))
    if (p) await base.profile.update('me', { hearts: next })
    return next
  })
}

/** Une erreur en exercice : -1 cœur. Renvoie les cœurs restants. */
export async function loseHeart(now = Date.now(), base: BarzaDB = db): Promise<number> {
  const { count } = await update((s) => lose(s, now), now, base)
  markInvite(count, dayKey(new Date(now)))
  return count
}

export async function addHearts(n: number, now = Date.now(), base: BarzaDB = db): Promise<number> {
  return (await update((s) => add(s, n, now), now, base)).count
}

/** Jeu du jour gagné : +1 cœur la première fois du jour (même au-delà de 5). */
export async function winMinigame(now = Date.now(), base: BarzaDB = db): Promise<{ gained: boolean; count: number }> {
  const day = dayKey(new Date(now))
  let gained = false
  const s = await update((h) => {
    gained = minigameAvailable(h, day)
    return minigameWin(h, day, now)
  }, now, base)
  // v0.15 : un jour gagné compte pour le succès « Amie de Vulpița ».
  if (!(await base.achievements.get(`jeu:${day}`))) await base.achievements.put({ id: `jeu:${day}`, at: new Date(now) })
  return { gained, count: s.count }
}

/** Jeu bonus gagné : +1 cœur la première fois du jour (séparé du Jeu du jour), et la journée de bonus est notée. */
export async function winBonus(now = Date.now(), base: BarzaDB = db): Promise<{ gained: boolean; count: number }> {
  const day = dayKey(new Date(now))
  let gained = false
  const s = await update((h) => {
    gained = bonusAvailable(h, day)
    return bonusWin(h, day, now)
  }, now, base)
  if (!(await base.achievements.get(`bonus:${day}`))) await base.achievements.put({ id: `bonus:${day}`, at: new Date(now) })
  return { gained, count: s.count }
}

/** Le jeu bonus du jour a-t-il déjà été gagné ? */
export async function bonusDone(now = Date.now(), base: BarzaDB = db): Promise<boolean> {
  return !!(await base.achievements.get(`bonus:${dayKey(new Date(now))}`))
}

/** Fin d'un quiz de récupération (réussi = +3, dans tous les cas un essai du jour en moins). */
export async function finishRecovery(success: boolean, now = Date.now(), base: BarzaDB = db): Promise<HeartsState> {
  return update((s) => recoveryAttempt(s, dayKey(new Date(now)), success, now), now, base)
}

export interface RecoveryQuestion { q: Question; misses: number }

/**
 * 5 questions tirées des erreurs fréquentes (journal d'erreurs, mots et phrases des packs),
 * complétées par des mots déjà vus. QCM seulement : on regagne des cœurs, ce n'est pas un examen.
 */
export async function buildRecovery(items: Map<string, CardItem>, seed = Date.now(), base: BarzaDB = db): Promise<RecoveryQuestion[]> {
  const rng = seededRng(seed)
  const errors = (await base.errors.toArray()).filter((e) => items.has(e.itemId) && !items.get(e.itemId)!.deprecated)
  const misses = new Map<string, number>()
  for (const e of errors) misses.set(e.itemId, (misses.get(e.itemId) ?? 0) + e.count)
  const ranked = [...misses.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  let ids = ranked.slice(0, 5)
  if (ids.length < 5) {
    const seen = new Set((await base.cards.toArray()).map((c) => c.itemId))
    const fill = shuffle([...seen].filter((id) => items.has(id) && !ids.includes(id) && !items.get(id)!.deprecated), rng)
    ids = [...ids, ...fill].slice(0, 5)
  }
  if (ids.length < 5) ids = [...ids, ...shuffle([...items.keys()].filter((id) => !ids.includes(id) && !items.get(id)!.deprecated), rng)].slice(0, 5)
  const chosen = ids.map((id) => items.get(id)!)
  const pool = [...items.values()].filter((it) => !it.deprecated)
  const qs = buildQuiz(chosen, pool, { ...DEFAULT_QUIZ_CONFIG, auto: false, kinds: ['qcm-ro-fr', 'qcm-fr-ro'], length: 5 }, rng)
  return qs.slice(0, 5).map((q) => ({ q, misses: misses.get(q.itemId) ?? 0 }))
}

/**
 * Réponse de récupération : pas d'XP ni de note (rien à « farmer »), mais une erreur va au journal
 * et repart d'office dans les révisions, comme au quiz.
 */
export async function recordRecoveryAnswer(q: Question, verdict: Verdict, now = new Date(), base: BarzaDB = db) {
  if (verdict === 'juste') return
  await base.transaction('rw', [base.errors, base.cards], async () => {
    const id = `${q.itemId}|${q.kind}`
    const prev = await base.errors.get(id)
    await base.errors.put({ id, itemId: q.itemId, kind: q.kind, count: (prev?.count ?? 0) + 1, lastAt: now })
    const card = await base.cards.get(cardId(q.itemId, 'ro-fr'))
    if (card && !card.suspended) await base.cards.put(addToReviews(card, now))
  })
}
