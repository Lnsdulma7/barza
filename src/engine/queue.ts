// File de révision : logique pure (sans base de données), testée dans tests/queue.test.ts.
// Une carte est « à revoir » si elle a déjà été vue et que son échéance est passée ;
// les cartes jamais vues sont « nouvelles » et limitées par jour.
import { isNew, type ReviewLogEntry, type StoredCard } from './srs'
import { State } from 'ts-fsrs'

export const DEFAULT_NEW_PER_DAY = 10
/** Une carte en apprentissage due dans ce délai revient dans la même session. */
export const SAME_SESSION_MS = 20 * 60_000

export function startOfDay(d: Date): Date {
  const s = new Date(d)
  s.setHours(0, 0, 0, 0)
  return s
}

export function endOfDay(d: Date): Date {
  const s = startOfDay(d)
  s.setDate(s.getDate() + 1)
  return s
}

/** Carte utilisable en session : non suspendue, et son élément existe encore (non retiré du pack). */
export function isActive(card: StoredCard, liveItems?: Set<string>): boolean {
  return !card.suspended && (!liveItems || liveItems.has(card.itemId))
}

/** Nombre de cartes nouvelles déjà commencées aujourd'hui (d'après le journal de révisions). */
export function newStartedToday(log: Pick<ReviewLogEntry, 'reviewedAt' | 'stateBefore'>[], now: Date): number {
  const start = startOfDay(now).getTime()
  return log.filter((l) => l.stateBefore === State.New && l.reviewedAt.getTime() >= start).length
}

export interface QueueStats {
  due: number
  newAvailable: number
  newToday: number
  newTodayProduction: number
  leeches: number
  total: number
}

export interface QueueOptions {
  newPerDay?: number
  newStartedToday?: number
  liveItems?: Set<string>
}

/**
 * Cartes à présenter aujourd'hui : d'abord les révisions dues (les plus en retard d'abord),
 * puis les nouvelles dans la limite du jour (RO→FR avant FR→RO, mots ajoutés depuis une histoire
 * d'abord, puis ordre de création).
 */
export function todayQueue(cards: StoredCard[], now: Date, opts: QueueOptions = {}): { due: StoredCard[]; fresh: StoredCard[] } {
  const active = cards.filter((c) => isActive(c, opts.liveItems))
  const due = active
    .filter((c) => !isNew(c) && c.due.getTime() <= now.getTime())
    .sort((a, b) => a.due.getTime() - b.due.getTime())
  const left = Math.max(0, (opts.newPerDay ?? DEFAULT_NEW_PER_DAY) - (opts.newStartedToday ?? 0))
  const fresh = active
    .filter((c) => isNew(c))
    .sort((a, b) =>
      a.direction !== b.direction
        ? a.direction === 'rec' ? -1 : 1
        : !!b.picked !== !!a.picked ? (a.picked ? -1 : 1)
        : a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id),
    )
    .slice(0, left)
  return { due, fresh }
}

export function queueStats(cards: StoredCard[], now: Date, opts: QueueOptions = {}): QueueStats {
  const { due, fresh } = todayQueue(cards, now, opts)
  const active = cards.filter((c) => isActive(c, opts.liveItems))
  return {
    due: due.length,
    newAvailable: active.filter(isNew).length,
    newToday: fresh.length,
    newTodayProduction: fresh.filter((c) => c.direction === 'prod').length,
    leeches: active.filter((c) => c.leech).length,
    total: opts.liveItems ? cards.filter((c) => opts.liveItems!.has(c.itemId)).length : cards.length,
  }
}

/**
 * Prévision des révisions sur `days` jours (aujourd'hui inclus, retards comptés aujourd'hui).
 * Les nouvelles cartes ne sont pas comptées : elles dépendent de la limite quotidienne.
 */
export function forecast(cards: StoredCard[], now: Date, days = 7, liveItems?: Set<string>): number[] {
  const out = new Array<number>(days).fill(0)
  const today = startOfDay(now).getTime()
  for (const c of cards) {
    if (!isActive(c, liveItems) || isNew(c)) continue
    const day = Math.floor((startOfDay(c.due).getTime() - today) / 86_400_000)
    const i = Math.max(0, Math.round(day))
    if (i < days) out[i]++
  }
  return out
}

/**
 * Session en cours : une file de cartes, et les cartes en apprentissage qui reviennent
 * plus tard dans la même session (après « À revoir » ou une étape d'apprentissage courte).
 */
export interface SessionState {
  queue: string[]
  /** Cartes distinctes de la session, pour la barre de progression. */
  total: number
  /** Cartes distinctes notées au moins une fois. */
  seen: string[]
  /** Cartes ratées au moins une fois pendant la session (fin de session : « erreurs à revoir »). */
  failed: string[]
  /** Première réponse réussie (ni « À revoir ») par carte. */
  firstTrySuccess: number
  /** Session du jour : une carte ratée ne revient qu'une fois (cartes déjà revenues). */
  returned?: string[]
}

export function startSession(cardIds: string[]): SessionState {
  return { queue: [...cardIds], total: cardIds.length, seen: [], failed: [], firstTrySuccess: 0 }
}

/**
 * Met à jour la session après une note. `failed` = note « À revoir ».
 * Si la nouvelle échéance tombe dans `SAME_SESSION_MS`, la carte est replacée en fin de file.
 */
export function advanceSession(s: SessionState, updated: StoredCard, failed: boolean, now: Date, opts: { once?: boolean } = {}): SessionState {
  const [head, ...rest] = s.queue
  if (head !== updated.id) throw new Error(`Carte inattendue : ${updated.id} (attendu ${head})`)
  const first = !s.seen.includes(head)
  const next: SessionState = {
    queue: rest,
    total: s.total,
    seen: first ? [...s.seen, head] : s.seen,
    failed: failed && !s.failed.includes(head) ? [...s.failed, head] : s.failed,
    firstTrySuccess: s.firstTrySuccess + (first && !failed ? 1 : 0),
    ...(s.returned ? { returned: s.returned } : {}),
  }
  if (opts.once) {
    // Session du jour (2026-12-10) : seule une carte ratée revient, et une seule fois, en fin de file.
    const returned = s.returned ?? []
    if (failed && !returned.includes(head)) {
      next.queue = [...next.queue, head]
      next.returned = [...returned, head]
    }
    return next
  }
  const comesBack = updated.state !== State.Review && updated.due.getTime() - now.getTime() <= SAME_SESSION_MS
  if (comesBack) next.queue = [...next.queue, head]
  return next
}

/** Carte(s) de la file à afficher en premier (la tête). */
export function currentCardId(s: SessionState): string | undefined {
  return s.queue[0]
}

/** Objectif du jour (v0.2) : nombre de cartes distinctes révisées aujourd'hui. */
export function cardsReviewedToday(log: Pick<ReviewLogEntry, 'reviewedAt' | 'cardId'>[], now: Date): number {
  const start = startOfDay(now).getTime()
  return new Set(log.filter((l) => l.reviewedAt.getTime() >= start).map((l) => l.cardId)).size
}
