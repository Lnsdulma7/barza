import { describe, expect, it } from 'vitest'
import {
  activeDays, activityByDay, dayState, leadingBlanks, monthDays, monthStart, plannedByDay,
} from '../src/engine/calendar'
import { EMPTY_FILTERS, filterRows, isSeen, type CardRow } from '../src/engine/cards-list'
import { retention, retentionCounts } from '../src/engine/progress'
import { newCard, Rating, State, type ReviewLogEntry, type StoredCard } from '../src/engine/srs'

const now = new Date(2026, 11, 10, 15, 0) // jeudi 10 décembre 2026
const at = (d: number, h = 10, m = 11) => new Date(2026, m, d, h)

function seen(itemId: string, due: Date, over: Partial<StoredCard> = {}): StoredCard {
  return { ...newCard(itemId, 'ro-fr', now), state: State.Review, reps: 3, stability: 5, due, ...over }
}

describe('grille du mois', () => {
  it('commence le lundi', () => {
    expect(leadingBlanks(new Date(2026, 11, 1))).toBe(1) // mardi
    expect(leadingBlanks(new Date(2027, 1, 1))).toBe(0) // lundi
    expect(leadingBlanks(new Date(2026, 10, 1))).toBe(6) // dimanche
  })

  it('décale les mois, même en changeant d’année', () => {
    expect(monthStart(now, 1)).toEqual(new Date(2027, 0, 1))
    expect(monthStart(now, -12)).toEqual(new Date(2025, 11, 1))
  })
})

describe('état d’un jour', () => {
  const frozen = new Set(['2026-12-05'])
  it('distingue série validée, révisé sous le seuil, gel et vide', () => {
    expect(dayState('2026-12-04', 120, frozen)).toBe('valide')
    expect(dayState('2026-12-04', 100, frozen)).toBe('valide')
    expect(dayState('2026-12-04', 40, frozen)).toBe('actif')
    expect(dayState('2026-12-04', 0, frozen)).toBe('vide')
    expect(dayState('2026-12-04', undefined, frozen)).toBe('vide')
  })
  it('un jour sauvé par un gel reste un gel, même avec un peu d’activité', () => {
    expect(dayState('2026-12-05', 30, frozen)).toBe('gel')
  })
})

describe('cartes prévues', () => {
  it('compte par jour, les cartes en retard pour aujourd’hui, sans nouvelles ni suspendues', () => {
    const cards = [
      seen('a', at(8)), // en retard
      seen('b', at(10, 20)), // aujourd'hui
      seen('c', at(12)),
      seen('d', at(12, 18)),
      seen('e', at(12), { suspended: true }),
      newCard('f', 'ro-fr', now),
      seen('g', at(12)),
    ]
    const p = plannedByDay(cards, now, new Set(['a', 'b', 'c', 'd', 'e', 'f']))
    expect(p.get('2026-12-10')).toBe(2)
    expect(p.get('2026-12-12')).toBe(2) // g n'est plus dans les packs
    expect(p.size).toBe(2)
  })
})

describe('mois de décembre', () => {
  const xp = new Map([['2026-12-08', 140], ['2026-12-09', 60], ['2026-12-10', 30]])
  const log = [{ reviewedAt: at(8) }, { reviewedAt: at(8, 11) }, { reviewedAt: at(9) }]
  const attempts = [{ at: at(9, 12) }, { at: at(10, 9) }]
  const activity = activityByDay(log, attempts, xp)
  const planned = new Map([['2026-12-10', 3], ['2026-12-11', 5]])
  const days = monthDays(monthStart(now), now, activity, new Set(['2026-12-07']), planned)

  it('a 31 jours et marque aujourd’hui', () => {
    expect(days).toHaveLength(31)
    expect(days.filter((d) => d.today).map((d) => d.key)).toEqual(['2026-12-10'])
  })

  it('donne l’activité et l’état des jours passés', () => {
    const d8 = days[7]
    expect(d8.state).toBe('valide')
    expect(d8.activity).toEqual({ xp: 140, cards: 2, exercises: 0 })
    expect(days[8].state).toBe('actif')
    expect(days[8].activity).toEqual({ xp: 60, cards: 1, exercises: 1 })
    expect(days[6].state).toBe('gel')
    expect(days[0].state).toBe('vide')
  })

  it('montre les cartes prévues seulement à partir d’aujourd’hui', () => {
    expect(days[9].planned).toBe(3)
    expect(days[10].planned).toBe(5)
    expect(days[10].future).toBe(true)
    expect(days[10].state).toBe('vide')
  })

  it('compte les jours actifs du mois', () => {
    expect(activeDays(days)).toBe(3)
  })
})

describe('rétention détaillée', () => {
  it('donne le nombre de cartes arrivées à échéance et retrouvées', () => {
    const log: Pick<ReviewLogEntry, 'reviewedAt' | 'rating' | 'stateBefore'>[] = [
      { reviewedAt: at(8), rating: Rating.Good, stateBefore: State.Review },
      { reviewedAt: at(8), rating: Rating.Again, stateBefore: State.Review },
      { reviewedAt: at(9), rating: Rating.Good, stateBefore: State.New },
      { reviewedAt: at(9), rating: Rating.Hard, stateBefore: State.Review },
    ]
    expect(retentionCounts(log)).toEqual({ reviewed: 3, recalled: 2 })
    expect(retention(log)).toBeCloseTo(2 / 3)
    expect(retentionCounts([])).toEqual({ reviewed: 0, recalled: 0 })
    expect(retention([])).toBeUndefined()
  })
})

describe('filtre « Déjà vus » de Mes cartes', () => {
  const row = (id: string, cards: StoredCard[]): CardRow =>
    ({ item: { id, ro: id, fr: id, tags: [], level: 'B1' }, cards, status: 'en-cours', packId: 'p', packTitle: 'P', haystack: id }) as unknown as CardRow
  const rows = [
    row('neuf', [newCard('neuf', 'ro-fr', now)]),
    row('ancien', [seen('ancien', at(12), { lastReview: at(2) })]),
    row('recent', [newCard('recent', 'fr-ro', now), seen('recent', at(12), { lastReview: at(9) })]),
  ]
  it('garde les mots vus au moins une fois, les plus récents d’abord', () => {
    expect(isSeen(rows[0])).toBe(false)
    expect(filterRows(rows, { ...EMPTY_FILTERS, status: 'vus' }).map((r) => r.item.id)).toEqual(['recent', 'ancien'])
  })
  it('ne change pas l’ordre sans ce filtre', () => {
    expect(filterRows(rows, EMPTY_FILTERS).map((r) => r.item.id)).toEqual(['neuf', 'ancien', 'recent'])
  })
})
