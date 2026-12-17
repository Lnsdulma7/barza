// Mini duel du jour (v0.35) côté base : état dans `profile.duel` (pas de nouvelle version Dexie),
// réponses dans `attempts` (exercice `duel:<type>`, XP fixée), lei de victoire dans `xpLog` (`lei:duel`, clé du jour).
import { buildDuel, DUEL_LEI, duelToday, startTry, type DuelQuestion, type DuelState } from '../engine/duel'
import type { CardItem } from '../engine/packs'
import { seededRng } from '../engine/quiz'
import { startOfDay } from '../engine/queue'
import { dayKey } from '../engine/xp'
import { db, type BarzaDB } from './db'

/** Duel du jour (créé et rangé dans le profil au premier appel de la journée). */
export async function readDuel(now = new Date(), base: BarzaDB = db): Promise<DuelState> {
  return base.transaction('rw', base.profile, async () => {
    const p = await base.profile.get('me')
    const s = duelToday(p?.duel, dayKey(now), seededRng(now.getTime()))
    if (p && p.duel !== s) await base.profile.update('me', { duel: s })
    return s
  })
}

async function patch(fn: (s: DuelState) => DuelState, now: Date, base: BarzaDB): Promise<DuelState> {
  return base.transaction('rw', base.profile, async () => {
    const p = await base.profile.get('me')
    const next = fn(duelToday(p?.duel, dayKey(now), seededRng(now.getTime())))
    if (p) await base.profile.update('me', { duel: next })
    return next
  })
}

/** Un duel commence : renvoie l'indice de l'essai (0 = premier du jour). */
export async function beginDuel(now = new Date(), base: BarzaDB = db): Promise<number> {
  return (await patch(startTry, now, base)).tries - 1
}

/** Victoire : duel fermé pour la journée, 15 lei une seule fois (clé du jour). Renvoie les lei gagnés. */
export async function winDuel(now = new Date(), base: BarzaDB = db): Promise<number> {
  const day = dayKey(now)
  await patch((s) => ({ ...s, won: true }), now, base)
  const key = `duel:${day}`
  return base.transaction('rw', base.xpLog, async () => {
    const exists = (await base.xpLog.toArray()).some((e) => e.key === key)
    if (exists) return 0
    await base.xpLog.add({ at: now, amount: DUEL_LEI, reason: 'lei:duel', key, day })
    return DUEL_LEI
  })
}

/** Une réponse du duel : tentative (XP fixée) et, si faute, journal d'erreurs (le mot revient en révision). */
export async function recordDuelAnswer(
  q: DuelQuestion, a: { correct: boolean; presque: boolean; answer: string; xp: number },
  now = new Date(), base: BarzaDB = db,
) {
  await base.transaction('rw', [base.attempts, base.errors], async () => {
    await base.attempts.add({
      itemId: q.itemId, exercise: `duel:${q.duel}`, correct: a.correct, answer: a.answer,
      verdict: a.correct ? (a.presque ? 'presque' : 'juste') : 'faux', expected: q.answer, at: now, fixedXp: a.correct ? a.xp : 0,
    })
    if (!a.correct) {
      const id = `${q.itemId}|${q.kind}`
      const prev = await base.errors.get(id)
      await base.errors.put({ id, itemId: q.itemId, kind: q.kind, count: (prev?.count ?? 0) + 1, lastAt: now, note: a.answer || undefined })
    }
  })
}

/**
 * Questions d'un duel : mots travaillés aujourd'hui (session du jour, révisions, exercices), puis mots déjà vus.
 */
export async function loadDuelQuestions(items: Map<string, CardItem>, seenIds: Set<string>, now = new Date(), base: BarzaDB = db): Promise<DuelQuestion[]> {
  const since = startOfDay(now)
  const [attempts, log] = await Promise.all([
    base.attempts.where('at').aboveOrEqual(since).toArray(),
    base.reviewLog.where('reviewedAt').aboveOrEqual(since).toArray(),
  ])
  const todayIds = new Set([
    ...attempts.filter((a) => !a.exercise.startsWith('duel:')).map((a) => a.itemId),
    ...log.map((l) => l.cardId.split('#')[0]),
  ])
  const pick = (ids: Iterable<string>) => [...ids].map((id) => items.get(id)).filter((x): x is CardItem => !!x)
  return buildDuel(pick(todayIds), pick(seenIds), [...items.values()], seededRng(now.getTime()))
}
