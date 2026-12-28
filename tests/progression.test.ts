import { describe, expect, it } from 'vitest'
import { activityStamps, lastDays, masteredAt, masteredByMonth, masteredNow, masteredSince, memoryStates, practice } from '../src/engine/progression'
import { activeSeconds } from '../src/engine/minutes'
import { newCard, Rating, State, type ReviewLogEntry, type StoredCard } from '../src/engine/srs'

const now = new Date(2026, 11, 28, 18, 0)
const ago = (days: number, seconds = 0) => new Date(now.getTime() - days * 86_400_000 + seconds * 1000)
const live = new Set(['voc.a', 'voc.b'])
const card = (itemId: string, stability: number): StoredCard => ({
  ...newCard(itemId, 'rec', ago(100)), state: State.Review, reps: 3, stability, due: ago(-30), lastReview: ago(1),
})
const log = (cardId: string, at: Date, stabilityBefore: number): ReviewLogEntry =>
  ({ cardId, reviewedAt: at, rating: Rating.Good, stateBefore: State.Review, stabilityBefore })

describe('mots maîtrisés dans le temps', () => {
  const cards = [card('voc.a', 30), card('voc.b', 40)]
  // voc.a a franchi les 21 jours il y a 3 jours ; voc.b les tenait déjà.
  const history = [log('voc.a#rec', ago(20), 5), log('voc.a#rec', ago(3), 9), log('voc.b#rec', ago(2), 25)]

  it('retrouve la solidité d’alors', () => {
    expect([...masteredAt(cards, history, live, ago(6))]).toEqual(['voc.b'])
  })
  it('garde un mot arrivé à échéance, pas un point faible', () => {
    const due = { ...card('voc.a', 30), due: ago(1) }
    const leech = { ...card('voc.b', 40), leech: true }
    expect([...masteredNow([due, leech], live)]).toEqual(['voc.a'])
    expect(memoryStates([due, leech], live, now)).toMatchObject({ maitrisees: 1, enCours: 1 })
  })
  it('compte les mots gagnés depuis le début de la période', () => {
    expect(masteredSince(cards, history, live, ago(6))).toBe(1)
    expect(masteredSince(cards, history, live, ago(1))).toBe(0)
  })
  it('donne le compte à la fin de chaque mois depuis le premier geste', () => {
    const months = masteredByMonth(cards, history, live, now)
    expect(months.map((m) => [m.month.getMonth(), m.count])).toEqual([[11, 2]])
    expect(masteredByMonth(cards, [], live, now)).toEqual([])
  })
})

describe('temps de pratique', () => {
  const stamps = activityStamps(
    [{ reviewedAt: ago(1), durationMs: 10_000 }, { reviewedAt: ago(1, 30), durationMs: 10_000 }],
    [{ at: ago(1, 90), itemId: 'ex.x', ms: 5_000 }, { at: ago(0), itemId: 'hist.x', ms: 20_000 }],
  )

  it('répartit le temps actif par activité sans en changer le total', () => {
    const p = practice(stamps)
    expect(p.seconds).toBe(activeSeconds(stamps.slice(0, 3)) + activeSeconds(stamps.slice(3)))
    expect(Object.fromEntries(p.parts.map((x) => [x.activity, x.seconds]))).toEqual({ exercices: 60, revisions: 40, lecture: 20 })
    expect(p.days.size).toBe(2)
    expect(p.sessions).toBe(2)
  })
  it('ne garde que la période demandée', () => {
    expect(practice(stamps, ago(0.5)).parts).toEqual([{ activity: 'lecture', seconds: 20 }])
  })
  it('liste les derniers jours, aujourd’hui compris', () => {
    expect(lastDays(now, 7).map((d) => d.getDate())).toEqual([22, 23, 24, 25, 26, 27, 28])
  })
})
