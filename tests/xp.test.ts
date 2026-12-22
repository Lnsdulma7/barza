import { describe, expect, it } from 'vitest'
import { Rating, State } from 'ts-fsrs'
import {
  attemptEvent, computeStreak, dayKey, goalXp, groupByDay, reviewEvent, scoreDay, streakMinXp, summarizeSession, testBonusXp, totalXp,
  type XpEvent,
} from '../src/engine/xp'

const T0 = new Date(2026, 11, 9, 10, 0, 0)
const at = (min: number) => new Date(T0.getTime() + min * 60_000)
const ev = (min: number, over: Partial<XpEvent> = {}): XpEvent => ({ at: at(min), key: `k${min}`, category: 'echeance', base: 10, outcome: 'juste', ...over })

describe('événements', () => {
  const log = { cardId: 'voc.x#rec', reviewedAt: T0, rating: Rating.Good as const, stateBefore: State.Review, stabilityBefore: 10 }
  it('révision à l’échéance : 10', () => {
    expect(reviewEvent(log, new Date(T0.getTime() - 10 * 86_400_000))).toMatchObject({ category: 'echeance', base: 10, outcome: 'juste' })
  })
  it('mot presque oublié (rétrievabilité < 0,8) : 15', () => {
    expect(reviewEvent(log, new Date(T0.getTime() - 60 * 86_400_000))).toMatchObject({ category: 'oublie', base: 15 })
  })
  it('nouvelle carte : 5 ; « À revoir » = erreur', () => {
    expect(reviewEvent({ ...log, stateBefore: State.New })).toMatchObject({ category: 'nouveau', base: 5 })
    expect(reviewEvent({ ...log, rating: Rating.Again }).outcome).toBe('faux')
  })
  it('tentatives : quiz, grammaire, conjugaison', () => {
    const a = { itemId: 'voc.x', correct: true, at: T0 }
    expect(attemptEvent({ ...a, exercise: 'qcm-rec' })?.base).toBe(4)
    expect(attemptEvent({ ...a, exercise: 'taper' })?.base).toBe(6)
    expect(attemptEvent({ ...a, exercise: 'gram:trous' })?.base).toBe(8)
    expect(attemptEvent({ ...a, exercise: 'conj-tableau:prezent', expected: 'merg' })?.base).toBe(2)
    expect(attemptEvent({ ...a, exercise: 'conj-sprint:prezent' })?.base).toBe(5)
    expect(attemptEvent({ ...a, exercise: 'placement' })).toBeUndefined()
  })
  it('chaque case de tableau a sa propre clé', () => {
    const a = { itemId: 'verb.a', correct: true, at: T0, exercise: 'conj-tableau:prezent' }
    expect(attemptEvent({ ...a, expected: 'merg' })!.key).not.toBe(attemptEvent({ ...a, expected: 'mergi' })!.key)
  })
})

describe('scoreDay', () => {
  it('base × niveau, arrondi', () => {
    expect(scoreDay([ev(0, { level: 'B2' })])[0].xp).toBe(12)
    expect(scoreDay([ev(0, { level: 'C1' })])[0].xp).toBe(14)
  })
  it('combo : +10 % dès 5, +20 % dès 10, +30 % dès 20', () => {
    const a = scoreDay(Array.from({ length: 20 }, (_, i) => ev(i * 0.1)))
    expect(a.map((x) => x.comboPct).slice(0, 5)).toEqual([0, 0, 0, 0, 10])
    expect(a[9].comboPct).toBe(20)
    expect(a[9].xp).toBe(12)
    expect(a[19].comboPct).toBe(30)
    expect(a[19].comboXp).toBe(3)
  })
  it('une erreur remet le combo à zéro, sans malus', () => {
    const a = scoreDay([ev(0), ev(1), ev(2, { outcome: 'faux' }), ev(3)])
    expect(a.map((x) => x.combo)).toEqual([1, 2, 0, 1])
    expect(a[2].xp).toBe(0)
  })
  it('« presque juste » : moitié, combo inchangé', () => {
    const a = scoreDay([ev(0), ev(1, { outcome: 'presque' }), ev(2)])
    expect(a[1].xp).toBe(5)
    expect(a.map((x) => x.combo)).toEqual([1, 1, 2])
  })
  it('pause de plus de 10 minutes : nouveau combo', () => {
    const a = scoreDay([ev(0), ev(1), ev(30)])
    expect(a[2].combo).toBe(1)
  })
  it('anti-farming : même élément le même jour ½, ¼, puis 0', () => {
    const a = scoreDay([0, 1, 2, 3].map((m) => ev(m * 20, { key: 'same' })))
    expect(a.map((x) => x.xp)).toEqual([10, 5, 3, 0])
  })
  it('mot maîtrisé travaillé hors échéance : ½', () => {
    expect(scoreDay([ev(0, { base: 4, mastered: true })])[0].xp).toBe(2)
  })
  it('l’ordre d’entrée ne change rien (tri chronologique)', () => {
    const evs = [ev(0), ev(1, { outcome: 'faux' }), ev(2), ev(3)]
    expect(totalXp(scoreDay([...evs].reverse()))).toBe(totalXp(scoreDay(evs)))
  })
  it('ne récompense pas le temps : 40 erreurs = 0 XP', () => {
    expect(totalXp(scoreDay(Array.from({ length: 40 }, (_, i) => ev(i, { outcome: 'faux' }))))).toBe(0)
  })
})

describe('summarizeSession', () => {
  it('lignes par catégorie, combo, réduits, erreurs', () => {
    const day = scoreDay([
      ev(0, { key: 'a' }), // avant la session
      ev(10, { key: 'a' }), // déjà vu aujourd'hui
      ev(11, { key: 'b', category: 'nouveau', base: 5 }),
      ev(12, { key: 'c', outcome: 'faux' }),
      ev(13, { key: 'd', category: 'oublie', base: 15 }),
    ])
    const s = summarizeSession(day, at(5))
    expect(s.lines).toEqual([{ category: 'oublie', count: 1, xp: 15 }, { category: 'nouveau', count: 1, xp: 5 }])
    expect(s.reduced).toEqual({ count: 1, xp: 5 })
    expect(s.errors).toBe(1)
    expect(s.total).toBe(25)
  })
})

describe('objectif et série', () => {
  it('objectif : XP choisi, sinon ancien objectif en cartes × 10, sinon 400', () => {
    expect(goalXp({ dailyGoal: 40 })).toBe(400)
    expect(goalXp({ dailyGoal: 40, dailyGoalXp: 600 })).toBe(600)
    expect(goalXp({})).toBe(400)
  })
  const days = (list: [number, number][]) => new Map(list.map(([d, xp]) => [dayKey(new Date(2026, 11, d)), xp]))
  const now = new Date(2026, 11, 20, 9)
  it('jours consécutifs ≥ 100 XP ; aujourd’hui pas encore fait ne casse rien', () => {
    const s = computeStreak(days([[17, 150], [18, 400], [19, 100]]), now)
    expect(s).toMatchObject({ streak: 3, todayValidated: false, yesterday: 'valide' })
  })
  it('un jour sous 100 XP ne compte pas', () => {
    expect(computeStreak(days([[18, 400], [19, 99]]), now)).toMatchObject({ streak: 0, yesterday: 'perdue', lostStreak: 1 })
  })
  it('un gel tous les 7 jours, 2 au plus', () => {
    const list: [number, number][] = Array.from({ length: 19 }, (_, i) => [i + 1, 200])
    expect(computeStreak(days(list), now)).toMatchObject({ streak: 19, freezes: 2, record: 19 })
  })
  it('un jour manqué utilise un gel automatiquement', () => {
    const list: [number, number][] = Array.from({ length: 7 }, (_, i) => [i + 12, 200])
    const s = computeStreak(days(list), now)
    expect(s).toMatchObject({ streak: 7, freezes: 0, yesterday: 'gel' })
    expect(s.frozenDays).toEqual([dayKey(new Date(2026, 11, 19))])
  })
  it('sans gel, la série repart ; le record reste', () => {
    const s = computeStreak(days([[10, 200], [11, 200], [12, 200], [20, 150]]), now)
    expect(s).toMatchObject({ streak: 1, record: 3, todayValidated: true })
  })
  it('regroupement par jour local', () => {
    const m = groupByDay([ev(0), ev(60 * 20)])
    expect([...m.keys()]).toEqual(['2026-12-09', '2026-12-10'])
  })
})

describe('bonus de bienvenue (test de niveau)', () => {
  it('offre exactement de quoi tomber sur le curseur de série, jamais plus', () => {
    expect(testBonusXp(0, 400)).toBe(streakMinXp(400))
    expect(testBonusXp(50, 400)).toBe(streakMinXp(400) - 50)
  })
  it('rien à offrir si le curseur est déjà atteint', () => {
    expect(testBonusXp(streakMinXp(400), 400)).toBe(0)
    expect(testBonusXp(streakMinXp(400) + 20, 400)).toBe(0)
  })
})
