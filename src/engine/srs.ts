// Répétition espacée : enveloppe fine autour de ts-fsrs.
// Décisions (journal du 2026-12-09) : FSRS, rétention cible 0,90 ;
// carte « comprendre » (langue apprise → ma langue) d'abord, carte « produire » (ma langue → langue apprise)
// créée quand la stabilité atteint 7 jours ;
// « Point faible » (sangsue) après 6 oublis.
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs'
import { t } from '../i18n'
import { getUiLang } from './langs'

export { Rating, State }
export type { Grade }

/**
 * Sens d'une carte, neutre en langue depuis le schéma 3 (Storklang v1) :
 * `rec` = comprendre (ex-RO→FR), `prod` = produire (ex-FR→RO). Ma progression ne dépend donc pas
 * de la langue de l'interface. Les anciens noms ne vivent plus que dans db/migrations.ts.
 */
export type Direction = 'rec' | 'prod'

export const DEFAULT_RETENTION = 0.9
export const PRODUCTION_UNLOCK_STABILITY_DAYS = 7
export const LEECH_LAPSES = 6
/** Au moins 2 rappels réussis : un seul « Facile » sur une carte neuve ne suffit pas à débloquer la carte « produire ». */
export const PRODUCTION_UNLOCK_MIN_REPS = 2

export interface StoredCard {
  /** `<itemId>#<sens>`, ex. `voc.famille.socru#rec` (avant le schéma 3 : `#ro-fr`) */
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
  /** Suspendue par l'utilisateur : hors des sessions, historique conservé. */
  suspended?: boolean
  /** Ajoutée à la main depuis une histoire (v0.16) : passe avant les autres nouvelles cartes. */
  picked?: boolean
  /** Dernière réinitialisation par l'utilisateur (l'historique d'avant est gardé). */
  resetAt?: Date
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
  /** Carte « produire » à créer, si cette révision vient de la débloquer. */
  unlocked?: StoredCard
}

/**
 * Applique une note à une carte.
 * `hasProductionCard` : la carte « produire » existe-t-elle déjà ?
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
    card.direction === 'rec' &&
    !opts.hasProductionCard &&
    rating !== Rating.Again &&
    updated.reps >= PRODUCTION_UNLOCK_MIN_REPS &&
    updated.stability >= PRODUCTION_UNLOCK_STABILITY_DAYS
  ) {
    result.unlocked = newCard(card.itemId, 'prod', now)
  }
  return result
}

/**
 * Réinitialise une carte : elle redevient nouvelle (progression FSRS et oublis à zéro, plus « point faible »).
 * Garde son identité, sa date de création (place dans la file des nouvelles) et sa suspension éventuelle.
 */
export function resetCard(card: StoredCard, now: Date): StoredCard {
  const fresh = newCard(card.itemId, card.direction, now)
  return { ...fresh, createdAt: card.createdAt, suspended: card.suspended, resetAt: now }
}

export function isDue(card: StoredCard, now: Date): boolean {
  return card.due.getTime() <= now.getTime()
}

/** Le planificateur considère-t-il cette carte comme jamais vue ? */
export function isNew(card: StoredCard): boolean {
  return card.state === State.New
}

/** Échéance prévue pour chacune des 4 notes, sans modifier la carte (libellés des boutons). */
export function previewDue(
  card: StoredCard,
  now: Date,
  scheduler: ReturnType<typeof makeScheduler> = makeScheduler(),
): Record<Grade, Date> {
  const preview = scheduler.repeat(toFsrs(card), now)
  return {
    [Rating.Again]: preview[Rating.Again].card.due,
    [Rating.Hard]: preview[Rating.Hard].card.due,
    [Rating.Good]: preview[Rating.Good].card.due,
    [Rating.Easy]: preview[Rating.Easy].card.due,
  } as Record<Grade, Date>
}

/** Intervalle lisible : « < 10 min », « 1 h », « 5 j », « 2 mois », « 1,5 an ». */
export function formatInterval(from: Date, to: Date): string {
  const min = Math.max(0, (to.getTime() - from.getTime()) / 60_000)
  if (min < 10) return t('intervalle.moins10')
  if (min < 60) return t('intervalle.min', { n: Math.round(min) })
  const h = min / 60
  if (h < 24) return t('intervalle.h', { n: Math.round(h) })
  const d = h / 24
  if (d < 30) return t('intervalle.j', { n: Math.round(d) })
  const m = d / 30
  if (m < 12) return t('intervalle.mois', { n: Math.round(m) })
  const y = Math.round((d / 365) * 10) / 10
  return t('intervalle.ans', { n: y, valeur: y.toLocaleString(getUiLang()) })
}
