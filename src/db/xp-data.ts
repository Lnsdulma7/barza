// XP côté base locale : événements tirés de l'historique, jours figés dans `xpLog`, objectif et série.
// Voir engine/xp.ts pour le barème. Ne modifie jamais les cartes, les compétences ni l'historique.
import { langOfItemId, packLangOfId, packsGeneration, readCards, readPacks } from './packs-cache'
import { getTargetLang, type LangCode } from '../engine/langs'
import type { Pack } from '../engine/content-types'
import { startOfDay } from '../engine/queue'
import { isMastered, skillId } from '../engine/skills'
import { SKILL_MASTERED_DAYS } from '../engine/skills'
import {
  attemptEvent, computeStreakFrom, conjTenseOf, dayKey, goalXp, groupByDay, streakMinXp, reviewEvent, scoreDay, totalXp,
  XP_RULES_VERSION, type StreakState, type XpAward, type XpEvent,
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

// Les packs pèsent lourd : l'index des niveaux n'est recalculé que si la liste des packs lus change. Seules les langues qui
// apparaissent dans l'historique (et la langue apprise) sont lues : un mot d'une autre langue garde son niveau.
const levelCache = new WeakMap<BarzaDB, { sig: string; levels: Map<string, string> }>()
async function cachedLevels(base: BarzaDB, langs: readonly LangCode[]): Promise<Map<string, string>> {
  const wanted = [...new Set([getTargetLang(), ...langs])].sort()
  await base.packs.count() // suivi pour liveQuery
  const sig = `${wanted.join(',')}#${packsGeneration(base)}`
  const hit = levelCache.get(base)
  if (hit && hit.sig === sig) return hit.levels
  const installes = await readPacks(base, wanted)
  const packs = installes.map((p) => p.data)
  // Seule la langue apprise est installée sur le téléphone : une langue de l'historique sans pack installé (sauvegarde
  // importée sur un appareil neuf) prend ses niveaux dans les packs embarqués, sinon ses mots seraient comptés au niveau par défaut.
  const presentes = new Set(installes.map((p) => packLangOfId(p.id) ?? getTargetLang()))
  const absentes = wanted.filter((l) => !presentes.has(l))
  if (absentes.length) {
    const { loadEmbeddedPacksOfLang } = await import('../content/embedded')
    for (const l of absentes) packs.push(...(await loadEmbeddedPacksOfLang(l)))
  }
  const levels = levelIndex(packs)
  levelCache.set(base, { sig, levels })
  return levels
}

/**
 * Au lancement, une dizaine d'écrans demandent en même temps le même calcul (accueil, route, succès, boutique…) : chacun
 * relisait tout l'historique. Les appels qui arrivent pendant qu'un calcul identique est en cours partagent son résultat ;
 * une écriture dans l'historique l'invalide, et rien n'est gardé une fois le calcul fini.
 */
const WATCHED = ['reviewLog', 'attempts', 'xpLog', 'cards', 'skills', 'profile', 'packs', 'canDo'] as const
const shared = new WeakMap<BarzaDB, { version: number; pending: Map<string, Promise<unknown>> }>()
function sharedOf(base: BarzaDB) {
  let entry = shared.get(base)
  if (entry) return entry
  const created = { version: 0, pending: new Map<string, Promise<unknown>>() }
  const bump = () => { created.version++; created.pending.clear() }
  const onWrite = (trans: { on: (event: string, cb: () => void) => unknown }) => { bump(); trans.on('complete', bump); trans.on('abort', bump) }
  for (const name of WATCHED) {
    const table = (base as unknown as Record<string, { hook: (...a: unknown[]) => void }>)[name]
    table.hook('creating', function (_k: unknown, _o: unknown, trans: never) { onWrite(trans) })
    table.hook('updating', function (_m: unknown, _k: unknown, _o: unknown, trans: never) { onWrite(trans) })
    table.hook('deleting', function (_k: unknown, _o: unknown, trans: never) { onWrite(trans) })
  }
  shared.set(base, created)
  return created
}
function once<T>(base: BarzaDB, key: string, compute: () => Promise<T>): Promise<T> {
  const entry = sharedOf(base)
  const hit = entry.pending.get(key)
  if (hit) return hit as Promise<T>
  const version = entry.version
  const run = compute().finally(() => { if (entry.version === version && entry.pending.get(key) === run) entry.pending.delete(key) })
  entry.pending.set(key, run)
  return run
}

/** Tous les événements d'XP de l'historique, à partir de `since` (inclus) s'il est donné. */
export function collectEvents(base: BarzaDB = db, since?: Date): Promise<XpEvent[]> {
  return once(base, `events|${since?.getTime() ?? ''}`, () => computeEvents(base, since))
}

async function computeEvents(base: BarzaDB, since?: Date): Promise<XpEvent[]> {
  const [log, attempts, cards, skills] = await Promise.all([
    base.reviewLog.orderBy('reviewedAt').toArray(),
    since ? base.attempts.where('at').aboveOrEqual(since).toArray() : base.attempts.toArray(),
    readCards(base),
    base.skills.where('kind').equals('conj').toArray(),
  ])
  const levels = await cachedLevels(base, [...new Set([...log.map((l) => langOfItemId(l.cardId)), ...attempts.map((a) => langOfItemId(a.itemId))])])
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
export function loadXpContext(now = new Date(), base: BarzaDB = db): Promise<XpContext> {
  return once(base, `ctx|${dayKey(now)}|${Math.floor(now.getTime() / 60000)}`, () => computeXpContext(now, base))
}

async function computeXpContext(now: Date, base: BarzaDB): Promise<XpContext> {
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
  const [log, att, profile] = await Promise.all([
    base.reviewLog.where('reviewedAt').aboveOrEqual(since).toArray(),
    base.attempts.where('at').aboveOrEqual(since).toArray(),
    base.profile.get('me'),
  ])
  const stamps: StudyStamp[] = [
    ...log.map((l) => ({ at: l.reviewedAt.getTime(), ms: l.durationMs })),
    ...att.map((a) => ({ at: a.at.getTime(), ms: a.ms })),
  ]
  const seconds = activeSecondsByDay(stamps, dayKey)
  // Crédit du test d'entrée : s'ajoute au temps réel du jour (rien d'annoncé comme cadeau).
  const credit = profile?.creditTest
  if (credit && credit.day >= MINUTES_CUTOVER) seconds.set(credit.day, (seconds.get(credit.day) ?? 0) + credit.seconds)
  return seconds
}
