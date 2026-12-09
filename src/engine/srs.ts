// Répétition espacée : enveloppe fine autour de ts-fsrs.
// Décisions (journal du 2026-12-09) : FSRS, rétention cible 0,90 ;
// vocabulaire RO→FR d'abord, FR→RO créée quand la stabilité atteint 7 jours ;
// « Point faible » (sangsue) après 6 oublis.
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs'

export { Rating, State }
export type { Grade }

export type Direction = 'ro-fr' | 'fr-ro'

export const DEFAULT_RETENTION = 0.9
export const PRODUCTION_UNLOCK_STABILITY_DAYS = 7
export const LEECH_LAPSES = 6

export interface StoredCard {
  /** `<itemId>#<sens>`, ex. `voc.famille.socru#ro-fr` */
  id: string
  itemId: string
  direction: Direction
  due: Date
  stability: number
  difficulty: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  state: State
  lastReview?: Date
  leech: boolean
  createdAt: Date
}

export interface ReviewLogEntry {
  cardId: string
  reviewedAt: Date
  rating: Grade
  stateBefore: State
  stabilityBefore: number
  durationMs?: number
}

export function cardId(itemId: string, direction: Direction): string {
  return `${itemId}#${direction}`
}

export function newCard(itemId: string, direction: Direction, now: Date): StoredCard {
  const c = createEmptyCard(now)
  return fromFsrs(c, { id: cardId(itemId, direction), itemId, direction, leech: false, createdAt: now })
}

function toFsrs(card: StoredCard): Card {
  return {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: 0,
    scheduled_days: card.scheduledDays,
    learning_steps: card.learningSteps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.lastReview,
  }
}

function fromFsrs(
  c: Card,
  meta: Pick<StoredCard, 'id' | 'itemId' | 'direction' | 'leech' | 'createdAt'>,
): StoredCard {
  return {
    ...meta,
    due: c.due,
    stability: c.stability,
    difficulty: c.difficulty,
    scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    lastReview: c.last_review,
  }
}

export function makeScheduler(retention = DEFAULT_RETENTION, fuzz = true) {
  return fsrs(generatorParameters({ request_retention: retention, enable_fuzz: fuzz }))
}

export interface ReviewResult {
  card: StoredCard
  log: ReviewLogEntry
  /** Carte FR→RO à créer, si cette révision vient de la débloquer. */
  unlocked?: StoredCard
}

/**
 * Applique une note à une carte.
 * `hasProductionCard` : la carte FR→RO existe-t-elle déjà ?
 */
export function review(
  card: StoredCard,
  rating: Grade,
  now: Date,
  opts: { scheduler?: ReturnType<typeof makeScheduler>; hasProductionCard?: boolean; durationMs?: number } = {},
): ReviewResult {
  const scheduler = opts.scheduler ?? makeScheduler()
  const { card: next } = scheduler.next(toFsrs(card), now, rating)
  const updated = fromFsrs(next, card)
  updated.leech = card.leech || updated.lapses >= LEECH_LAPSES
  const log: ReviewLogEntry = {
    cardId: card.id,
    reviewedAt: now,
    rating,
    stateBefore: card.state,
    stabilityBefore: card.stability,
    durationMs: opts.durationMs,
  }
  const result: ReviewResult = { card: updated, log }
  if (
    card.direction === 'ro-fr' &&
    !opts.hasProductionCard &&
    updated.stability >= PRODUCTION_UNLOCK_STABILITY_DAYS
  ) {
    result.unlocked = newCard(card.itemId, 'fr-ro', now)
  }
  return result
}

export function isDue(card: StoredCard, now: Date): boolean {
  return card.due.getTime() <= now.getTime()
}
