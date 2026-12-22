import { describe, expect, it } from 'vitest'
import { Rating, State } from 'ts-fsrs'
import { makeScheduler, newCard, review, type StoredCard } from '../src/engine/srs'
import {
  advanceSession, cardsReviewedToday, currentCardId, forecast, newStartedToday, queueStats, startSession, todayQueue,
} from '../src/engine/queue'

const now = new Date('2026-12-10T10:00:00')
const sched = makeScheduler(0.9, false)

function reviewed(id: string, dueInDays: number, extra: Partial<StoredCard> = {}): StoredCard {
  const c = newCard(id, 'rec', new Date('2026-12-01T08:00:00'))
  return { ...c, state: State.Review, reps: 3, stability: 5, due: new Date(now.getTime() + dueInDays * 86_400_000), ...extra }
}

describe('file du jour', () => {
  it('sépare les révisions dues (plus en retard d’abord) et les nouvelles', () => {
    const cards = [reviewed('voc.a.x', -1), reviewed('voc.a.y', -3), reviewed('voc.a.z', 2), newCard('voc.a.n', 'rec', now)]
    const q = todayQueue(cards, now)
    expect(q.due.map((c) => c.itemId)).toEqual(['voc.a.y', 'voc.a.x'])
    expect(q.fresh.map((c) => c.itemId)).toEqual(['voc.a.n'])
  })

  it('limite les nouvelles à 10 par jour, en tenant compte de celles déjà commencées', () => {
    const fresh = Array.from({ length: 30 }, (_, i) => newCard(`voc.a.n${i}`, 'rec', new Date(now.getTime() + i)))
    expect(todayQueue(fresh, now).fresh).toHaveLength(10)
    expect(todayQueue(fresh, now, { newStartedToday: 7 }).fresh).toHaveLength(3)
    expect(todayQueue(fresh, now, { newStartedToday: 12 }).fresh).toHaveLength(0)
    // Ordre du pack conservé.
    expect(todayQueue(fresh, now).fresh[0].itemId).toBe('voc.a.n0')
  })

  it('exclut les cartes suspendues et celles dont l’élément a été retiré', () => {
    const cards = [reviewed('voc.a.x', -1, { suspended: true }), reviewed('voc.a.y', -1), reviewed('voc.a.z', -1)]
    const q = todayQueue(cards, now, { liveItems: new Set(['voc.a.x', 'voc.a.y']) })
    expect(q.due.map((c) => c.itemId)).toEqual(['voc.a.y'])
  })

  it('compte les points faibles, les nouvelles FR→RO, et compte les nouvelles commencées aujourd’hui', () => {
    const cards = [reviewed('voc.a.x', -1, { leech: true }), newCard('voc.a.y', 'prod', now), newCard('voc.a.z', 'rec', now)]
    const s = queueStats(cards, now)
    expect(s).toMatchObject({ due: 1, newToday: 2, newTodayProduction: 1, leeches: 1, total: 3 })
    const log = [
      { reviewedAt: new Date('2026-12-10T08:00:00'), stateBefore: State.New },
      { reviewedAt: new Date('2026-12-10T08:01:00'), stateBefore: State.Review },
      { reviewedAt: new Date('2026-12-09T22:00:00'), stateBefore: State.New },
    ]
    expect(newStartedToday(log, now)).toBe(1)
  })

  it('prévoit les révisions sur 7 jours, retards comptés aujourd’hui', () => {
    const cards = [reviewed('voc.a.a', -5), reviewed('voc.a.b', 0), reviewed('voc.a.c', 1), reviewed('voc.a.d', 6), reviewed('voc.a.e', 9), newCard('voc.a.n', 'rec', now)]
    expect(forecast(cards, now)).toEqual([2, 1, 0, 0, 0, 0, 1])
  })

  it('objectif du jour : cartes distinctes révisées depuis minuit', () => {
    const log = [
      { cardId: 'a', reviewedAt: new Date('2026-12-10T08:00:00') },
      { cardId: 'a', reviewedAt: new Date('2026-12-10T08:05:00') },
      { cardId: 'b', reviewedAt: new Date('2026-12-10T09:00:00') },
      { cardId: 'c', reviewedAt: new Date('2026-12-09T23:00:00') },
    ]
    expect(cardsReviewedToday(log, now)).toBe(2)
  })
})

describe('session', () => {
  it('une carte ratée revient en fin de session ; une carte réussie sort', () => {
    const a = newCard('voc.a.a', 'rec', now)
    const b = newCard('voc.a.b', 'rec', now)
    let s = startSession([a.id, b.id])
    const ra = review(a, Rating.Again, now, { scheduler: sched }).card
    s = advanceSession(s, ra, true, now)
    expect(s.queue).toEqual([b.id, a.id])
    expect(s.failed).toEqual([a.id])

    const rb = review({ ...b }, Rating.Easy, now, { scheduler: sched }).card
    s = advanceSession(s, rb, false, now)
    expect(s.queue).toEqual([a.id])
    expect(s.seen).toEqual([a.id, b.id])
    expect(s.firstTrySuccess).toBe(1)

    // Deuxième passage réussi : la carte compte toujours comme erreur, pas comme réussite au premier essai.
    let ra2 = ra
    let guard = 0
    while (currentCardId(s) && guard++ < 10) {
      const t = new Date(Math.max(now.getTime(), ra2.due.getTime()))
      ra2 = review(ra2, Rating.Good, t, { scheduler: sched }).card
      s = advanceSession(s, ra2, false, t)
    }
    expect(s.queue).toEqual([])
    expect(s.firstTrySuccess).toBe(1)
    expect(s.failed).toEqual([a.id])
  })

  it('refuse une note sur une carte qui n’est pas en tête de file', () => {
    const a = newCard('voc.a.a', 'rec', now)
    const s = startSession(['autre'])
    expect(() => advanceSession(s, a, false, now)).toThrow()
  })
})

describe('queueStats : langue apprise', () => {
  it('le total ne compte que les cartes des éléments vivants (langue apprise)', () => {
    const now = new Date('2026-12-22T10:00:00')
    const cards = [newCard('voc.a.x', 'rec', now), newCard('voc.en.salutations.hello', 'rec', now)]
    expect(queueStats(cards, now).total).toBe(2)
    expect(queueStats(cards, now, { liveItems: new Set(['voc.en.salutations.hello']) }).total).toBe(1)
  })
})
