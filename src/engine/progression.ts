// « Ma progression » (maquette validée le 2026-12-28) : mots maîtrisés gagnés, jours actifs et temps de pratique.
// Logique pure, testée dans tests/progression.test.ts.
import { MASTERED_DAYS } from './cards-list'
import { gestureSeconds, type StudyStamp } from './minutes'
import { cardsByState } from './progress'
import { isNew, type ReviewLogEntry, type StoredCard } from './srs'
import { dayKey } from './xp'

/** Au-delà de cette pause entre deux gestes, on compte une nouvelle session. */
export const SESSION_GAP_S = 300

/** Une carte tient « dans la durée » : ni suspendue ni point faible, au moins 21 jours de solidité. */
const holds = (c: StoredCard, stability: number) => !c.leech && stability >= MASTERED_DAYS

/**
 * Mots qui étaient maîtrisés à la date donnée. La solidité d'alors d'une carte est celle notée
 * avant sa première révision suivante ; sans révision depuis, la carte n'a pas changé.
 */
export function masteredAt(cards: StoredCard[], log: ReviewLogEntry[], liveItems: Set<string>, date: Date): Set<string> {
  const firstAfter = new Map<string, ReviewLogEntry>()
  for (const l of log) {
    if (l.reviewedAt < date) continue
    const prev = firstAfter.get(l.cardId)
    if (!prev || l.reviewedAt < prev.reviewedAt) firstAfter.set(l.cardId, l)
  }
  const byItem = new Map<string, boolean>()
  for (const c of cards) {
    if (!liveItems.has(c.itemId) || c.suspended || c.createdAt >= date) continue
    const next = firstAfter.get(c.id)
    const stability = next ? next.stabilityBefore : isNew(c) ? 0 : c.stability
    // Une carte réinitialisée depuis perd aussi son passé : on ne le reconstruit pas.
    byItem.set(c.itemId, (byItem.get(c.itemId) ?? true) && holds(c, stability))
  }
  return new Set([...byItem].filter(([, ok]) => ok).map(([id]) => id))
}

/** Mots maîtrisés aujourd'hui. Un mot arrivé à échéance le reste tant qu'il n'est pas raté. */
export function masteredNow(cards: StoredCard[], liveItems: Set<string>): Set<string> {
  const byItem = new Map<string, boolean>()
  for (const c of cards) {
    if (!liveItems.has(c.itemId) || c.suspended) continue
    byItem.set(c.itemId, (byItem.get(c.itemId) ?? true) && !isNew(c) && holds(c, c.stability))
  }
  return new Set([...byItem].filter(([, ok]) => ok).map(([id]) => id))
}

/** « Mots par état » avec la règle ci-dessus : un mot à échéance reste dans les maîtrisés. */
export function memoryStates(cards: StoredCard[], liveItems: Set<string>, now: Date): ReturnType<typeof cardsByState> {
  const s = cardsByState(cards, liveItems, now)
  const maitrisees = masteredNow(cards, liveItems).size
  return { ...s, maitrisees, enCours: s.enCours - (maitrisees - s.maitrisees) }
}

/** Nombre de mots maîtrisés maintenant qui ne l'étaient pas au début de la période. */
export function masteredSince(cards: StoredCard[], log: ReviewLogEntry[], liveItems: Set<string>, start: Date): number {
  const before = masteredAt(cards, log, liveItems, start)
  return [...masteredNow(cards, liveItems)].filter((id) => !before.has(id)).length
}

/** Mots maîtrisés à la fin de chaque mois, depuis le premier geste (6 mois au plus). */
export function masteredByMonth(
  cards: StoredCard[], log: ReviewLogEntry[], liveItems: Set<string>, now: Date, months = 6,
): { month: Date; count: number }[] {
  // La langue apprise seulement.
  log = log.filter((l) => liveItems.has(l.cardId.split('#')[0]))
  if (!log.length) return []
  const first = new Date(Math.min(...log.map((l) => l.reviewedAt.getTime())))
  const out: { month: Date; count: number }[] = []
  for (let i = months - 1; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 1)
    if (end <= first) continue
    const set = i === 0 ? masteredNow(cards, liveItems) : masteredAt(cards, log, liveItems, end)
    out.push({ month, count: set.size })
  }
  return out
}

export type Activity = 'exercices' | 'revisions' | 'lecture'
export interface ActivityStamp extends StudyStamp { activity: Activity }

export function activityStamps(
  log: Pick<ReviewLogEntry, 'reviewedAt' | 'durationMs'>[],
  attempts: { at: Date; ms?: number; itemId: string }[],
): ActivityStamp[] {
  return [
    ...log.map((l) => ({ at: l.reviewedAt.getTime(), ms: l.durationMs, activity: 'revisions' as const })),
    ...attempts.map((a) => ({ at: a.at.getTime(), ms: a.ms, activity: a.itemId.startsWith('hist.') ? 'lecture' as const : 'exercices' as const })),
  ].sort((a, b) => a.at - b.at)
}

export interface Practice {
  /** Secondes de pratique, toutes activités. */
  seconds: number
  /** Détail par activité, de la plus longue à la plus courte (sans les activités vides). */
  parts: { activity: Activity; seconds: number }[]
  /** Jours avec au moins un geste (clés AAAA-MM-JJ). */
  days: Set<string>
  sessions: number
}

/**
 * Temps de pratique depuis `start`. Même calcul que le temps actif du jour (engine/minutes.ts) :
 * chaque geste compte le temps écoulé depuis le précédent, et va à sa propre activité.
 */
export function practice(stamps: ActivityStamp[], start?: Date): Practice {
  const kept = stamps.filter((s) => !start || s.at >= start.getTime())
  const byDay = new Map<string, ActivityStamp[]>()
  for (const s of kept) {
    const k = dayKey(new Date(s.at))
    const list = byDay.get(k) ?? []
    list.push(s)
    byDay.set(k, list)
  }
  const byActivity = new Map<Activity, number>()
  let sessions = 0
  for (const list of byDay.values()) {
    let prev: ActivityStamp | undefined
    for (const s of list) {
      const gap = prev ? (s.at - prev.at) / 1000 : Infinity
      if (gap > SESSION_GAP_S) sessions++
      const seconds = gestureSeconds(s, prev)
      byActivity.set(s.activity, (byActivity.get(s.activity) ?? 0) + seconds)
      prev = s
    }
  }
  const parts = [...byActivity]
    .map(([activity, seconds]) => ({ activity, seconds }))
    .sort((a, b) => b.seconds - a.seconds)
  return { seconds: parts.reduce((n, p) => n + p.seconds, 0), parts, days: new Set(byDay.keys()), sessions }
}

/** Les `n` derniers jours, du plus ancien à aujourd'hui. */
export function lastDays(now: Date, n: number): Date[] {
  return Array.from({ length: n }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i)))
}
