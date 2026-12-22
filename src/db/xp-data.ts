// XP côté base locale : événements tirés de l'historique, jours figés dans `xpLog`, objectif et série.
// Voir engine/xp.ts pour le barème. Ne modifie jamais les cartes, les compétences ni l'historique.
import type { Pack } from '../engine/content-types'
import { startOfDay } from '../engine/queue'
import { isMastered, skillId } from '../engine/skills'
import { SKILL_MASTERED_DAYS } from '../engine/skills'
import {
  attemptEvent, computeStreakFrom, conjTenseOf, dayKey, goalXp, groupByDay, streakMinXp, reviewEvent, scoreDay, testBonusXp, totalXp,
  XP_RULES_VERSION, XP_TEST_BONUS_REASON, type StreakState, type XpAward, type XpEvent,
} from '../engine/xp'
import { State } from '../engine/srs'
import { activeSecondsByDay, dayValidated, minutesFor, MINUTES_CUTOVER, streakSeconds, type Minutes, type StudyStamp } from '../engine/minutes'
import { db, DEFAULT_PROFILE, type BarzaDB, type XpEntry } from './db'

/** Niveau CECR de chaque élément des packs (mots, phrases, exercices, leçons, verbes). */
export function levelIndex(packs: Pack[]): Map<string, string> {
  const m = new Map<string, string>()
  for (const p of packs) for (const it of p.items as { id: string; level?: string }[]) if (it.level) m.set(it.id, it.level)
  return m
}

// Les packs pèsent lourd : l'index des niveaux n'est recalculé que si la liste des packs change.
const levelCache = new WeakMap<BarzaDB, { sig: string; levels: Map<string, string> }>()
async function cachedLevels(base: BarzaDB): Promise<Map<string, string>> {
  const sig = (await base.packs.toCollection().primaryKeys()).join('|') + '#' + (await base.packs.count())
  const hit = levelCache.get(base)
  if (hit && hit.sig === sig) return hit.levels
  const levels = levelIndex((await base.packs.toArray()).map((p) => p.data))
  levelCache.set(base, { sig, levels })
  return levels
}

/** Tous les événements d'XP de l'historique, à partir de `since` (inclus) s'il est donné. */
export async function collectEvents(base: BarzaDB = db, since?: Date): Promise<XpEvent[]> {
  const [log, attempts, levels, cards, skills] = await Promise.all([
    base.reviewLog.orderBy('reviewedAt').toArray(),
    since ? base.attempts.where('at').aboveOrEqual(since).toArray() : base.attempts.toArray(),
    cachedLevels(base),
    base.cards.toArray(),
    base.skills.where('kind').equals('conj').toArray(),
  ])
  // « Maîtrisé » = même seuil que Mes cartes (stabilité ≥ 21 jours), état actuel.
  const masteredItems = new Set(cards.filter((c) => c.direction === 'rec' && c.state === State.Review && c.stability >= SKILL_MASTERED_DAYS).map((c) => c.itemId))
  const masteredConj = new Set(skills.filter((s) => isMastered(s)).map((s) => s.id))
  const out: XpEvent[] = []
  const prev = new Map<string, Date>()
  const from = since?.getTime() ?? -Infinity
  for (const l of log) {
    if (l.reviewedAt.getTime() >= from) {
      const itemId = l.cardId.slice(0, l.cardId.lastIndexOf('#'))
      out.push(reviewEvent(l, prev.get(l.cardId), levels.get(itemId)))
    }
    prev.set(l.cardId, l.reviewedAt)
  }
  // Histoires (v0.16) : une question déjà réussie un jour précédent rapporte moitié moins (anti-« farming »).
  const histDone = new Map<string, number>()
  const histAll = since ? await base.attempts.filter((a) => a.exercise.startsWith('hist:')).toArray() : attempts
  for (const a of histAll)
    if (a.correct && a.exercise.startsWith('hist:')) histDone.set(a.exercise, Math.min(histDone.get(a.exercise) ?? Infinity, a.at.getTime()))
  for (const a of attempts) {
    if (a.exercise.startsWith('hist:')) {
      const first = histDone.get(a.exercise)
      const e = attemptEvent(a, levels.get(a.itemId), first !== undefined && dayKey(new Date(first)) < dayKey(a.at))
      if (e) out.push(e)
      continue
    }
    const tense = conjTenseOf(a.exercise)
    const mastered = tense ? masteredConj.has(skillId('conj', a.itemId, tense)) && !a.exercise.startsWith('conj-tableau:') : a.exercise.startsWith('qcm') || ['taper', 'trous', 'ordre'].includes(a.exercise) ? masteredItems.has(a.itemId) : false
    const e = attemptEvent(a, levels.get(a.itemId), mastered)
    if (e) out.push(e)
  }
  return out
}

/**
 * Fige le total des journées terminées qui ne le sont pas encore (première ouverture de la v0.11 :
 * tout l'historique). Idempotent. Renvoie le nombre de jours figés.
 */
export async function freezePastDays(now = new Date(), base: BarzaDB = db): Promise<number> {
  const today = dayKey(now)
  const log = await base.xpLog.toArray()
  const frozen = new Set(log.filter((e) => e.reason === 'jour').map((e) => e.day))
  const bonus = new Map<string, number>()
  for (const e of log) if (e.reason.startsWith('bonus:')) bonus.set(dayKey(e.at), (bonus.get(dayKey(e.at)) ?? 0) + e.amount)
  const byDay = groupByDay(await collectEvents(base))
  const keys = new Set([...byDay.keys(), ...bonus.keys()])
  const rows = [...keys].sort()
    .filter((k) => k < today && !frozen.has(k))
    .map((k) => {
      const [y, m, d] = k.split('-').map(Number)
      return { at: new Date(y, m - 1, d), amount: totalXp(scoreDay(byDay.get(k) ?? [])) + (bonus.get(k) ?? 0), reason: 'jour', day: k, rules: XP_RULES_VERSION }
    })
  if (rows.length) await base.xpLog.bulkAdd(rows)
  return rows.length
}

export interface XpContext {
  total: number
  today: number
  goal: number
  /** XP du jour qui valident la série (moitié de l'objectif). */
  streakMin: number
  todayAwards: XpAward[]
  /** Bonus du jour (rappels de leçon), hors réponses. */
  todayBonuses: XpEntry[]
  streak: StreakState
  /** Objectif du jour en minutes (5/10/15/20) et temps actif d'aujourd'hui, en secondes (≈, déduit de l'historique). */
  minutes: Minutes
  todaySeconds: number
  /** Secondes d'activité qui valident la série aujourd'hui (moitié du temps prévu). */
  streakSeconds: number
  /** Jours validés pour la série : XP avant la bascule aux minutes (MINUTES_CUTOVER), temps actif ensuite. */
  validated: Set<string>
  /** XP par jour (clé AAAA-MM-JJ) : jours figés et aujourd'hui. Pour le calendrier de série. */
  days: Map<string, number>
}

/** Tout ce qu'affichent l'accueil, la fin de session et le profil. */
export async function loadXpContext(now = new Date(), base: BarzaDB = db): Promise<XpContext> {
  const start = startOfDay(now)
  const [entries, todayEvents, profile] = await Promise.all([
    base.xpLog.toArray(),
    collectEvents(base, start),
    base.profile.get('me'),
  ])
  const todayAwards = scoreDay(todayEvents.filter((e) => e.at.getTime() >= start.getTime()))
  const todayBonuses = entries.filter((e) => e.reason.startsWith('bonus:') && e.at.getTime() >= start.getTime())
  const today = totalXp(todayAwards) + todayBonuses.reduce((n, e) => n + e.amount, 0)
  const days = new Map<string, number>()
  let total = today
  for (const e of entries) {
    if (e.reason !== 'jour' || !e.day || e.day >= dayKey(now)) continue
    if (days.has(e.day)) continue
    days.set(e.day, e.amount)
    total += e.amount
  }
  days.set(dayKey(now), today)
  // Gels achetés en boutique (lignes `lei:achat` de l'objet « gel »), par jour d'achat.
  const bought = entries.filter((e) => e.reason === 'lei:achat' && e.itemId === 'gel').map((e) => dayKey(e.at))
  const full = { ...DEFAULT_PROFILE, ...profile }
  const goal = goalXp(full)
  const seconds = await activeSecondsPerDay(base)
  const validated = new Set<string>()
  for (const k of new Set([...days.keys(), ...seconds.keys()]))
    if (dayValidated(k, seconds.get(k) ?? 0, minutesFor(full, k), (days.get(k) ?? 0) >= streakMinXp(goal, k))) validated.add(k)
  const todayKey = dayKey(now)
  const minutes = minutesFor(full, todayKey)
  return {
    total, today, goal, streakMin: streakMinXp(goal), todayAwards, todayBonuses,
    streak: computeStreakFrom(validated, now, bought),
    minutes, todaySeconds: seconds.get(todayKey) ?? 0, streakSeconds: streakSeconds(minutes), validated, days,
  }
}

/** Temps actif par jour depuis la bascule aux minutes (révisions + tentatives), en secondes. */
export async function activeSecondsPerDay(base: BarzaDB = db): Promise<Map<string, number>> {
  const [y, m, d] = MINUTES_CUTOVER.split('-').map(Number)
  const since = new Date(y, m - 1, d)
  const [log, att] = await Promise.all([
    base.reviewLog.where('reviewedAt').aboveOrEqual(since).toArray(),
    base.attempts.where('at').aboveOrEqual(since).toArray(),
  ])
  const stamps: StudyStamp[] = [
    ...log.map((l) => ({ at: l.reviewedAt.getTime(), ms: l.durationMs })),
    ...att.map((a) => ({ at: a.at.getTime(), ms: a.ms })),
  ]
  return activeSecondsByDay(stamps, dayKey)
}

export interface TestBonusResult { before: number; offered: number; after: number; goal: number; streakDay: number }

/**
 * Offre l'XP du bonus de bienvenue (une seule fois, à la fin du test de niveau). `null` si déjà
 * offert, ou si le curseur de série est déjà atteint sans bonus (rien à offrir).
 */
export async function grantTestBonus(now = new Date(), base: BarzaDB = db): Promise<TestBonusResult | null> {
  // Lecture + écriture dans la même transaction : deux appels concurrents (double-tap, effet rejoué) ne
  // doivent jamais accorder le bonus deux fois.
  const granted = await base.transaction('rw', [base.profile, base.reviewLog, base.attempts, base.packs, base.cards, base.skills, base.xpLog], async () => {
    const already = await base.xpLog.filter((e) => e.reason === XP_TEST_BONUS_REASON).count()
    if (already) return null
    const before = await loadXpContext(now, base)
    const offered = testBonusXp(before.today, before.goal)
    if (offered <= 0) return null
    await base.xpLog.add({ at: now, amount: offered, reason: XP_TEST_BONUS_REASON })
    return { before: before.today, offered, goal: before.goal }
  })
  if (!granted) return null
  const after = await loadXpContext(now, base)
  return { ...granted, after: after.today, streakDay: after.streak.streak }
}
