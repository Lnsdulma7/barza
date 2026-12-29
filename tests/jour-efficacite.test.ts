import { describe, expect, it } from 'vitest'
import { State } from 'ts-fsrs'
import { fragileFirst } from '../src/engine/fragile'
import { adaptFresh, interleave, revisitCount, pickGuess, pickRevisit, pushRecent } from '../src/engine/jour-efficacite'
import { seededRng } from '../src/engine/quiz'
import type { StoredCard } from '../src/engine/srs'
import type { JourEx } from '../src/engine/jour'

const now = new Date('2026-12-29T10:00:00Z')
const day = (n: number) => new Date(now.getTime() - n * 86_400_000)
const card = (id: string, over: Partial<StoredCard> = {}): StoredCard => ({
  id: `${id}#rec`, itemId: id, direction: 'rec', due: day(1), stability: 5, difficulty: 5, scheduledDays: 5, learningSteps: 0, reps: 3, lapses: 0,
  state: State.Review, lastReview: day(6), leech: false, createdAt: day(30), ...over,
})

describe('mots fragiles d\'abord', () => {
  it('points faibles puis plus faible chance de rappel', () => {
    const a = card('a', { stability: 30, lastReview: day(2) }) // solide
    const b = card('b', { stability: 2, lastReview: day(10) }) // fragile
    const c = card('c', { leech: true, stability: 40, lastReview: day(1) })
    expect(fragileFirst([a, b, c], now).map((x) => x.itemId)).toEqual(['c', 'b', 'a'])
  })
  it('anciens mots : pas les nouveaux, pas ceux déjà joués, les plus fragiles', () => {
    const cards = [card('a'), card('b', { stability: 1 }), card('n', { state: State.New, reps: 0, lastReview: undefined }), card('x', { stability: 0.5 })]
    expect(pickRevisit(cards, now, new Set(['x']), undefined, 2)).toEqual(['b', 'a'])
  })
})

describe('exercices mélangés', () => {
  const ex = (k: string): JourEx => ({ kind: 'taper', key: k, itemId: k, prompt: '', accepted: [], answer: '' })
  it('intercale les anciens, sans en perdre ni en coller deux', () => {
    const out = interleave(['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9'].map(ex), ['o1', 'o2', 'o3', 'o4'].map(ex))
    expect(out).toHaveLength(13)
    const idx = out.map((e, i) => (e.key.startsWith('o') ? i : -1)).filter((i) => i >= 0)
    expect(idx.every((v, i) => i === 0 || v - idx[i - 1] > 1)).toBe(true)
  })
  it('sans ancien mot : liste inchangée', () => {
    const t = [ex('t1')]
    expect(interleave(t, [])).toBe(t)
  })
})

describe('deviner avant la scène', () => {
  it('2 mots distincts parmi ceux du jour', () => {
    const g = pickGuess(['a', 'b', 'c', 'd', 'e'], seededRng(1))
    expect(g).toHaveLength(2)
    expect(new Set(g).size).toBe(2)
  })
})

describe('anciens mots à mêler', () => {
  it('au plus le tiers du budget, jamais plus de 4', () => {
    expect(revisitCount(15)).toBe(4)
    expect(revisitCount(9)).toBe(3)
    expect(revisitCount(4)).toBe(1)
    expect(revisitCount(2)).toBe(0)
  })
})

describe('difficulté adaptée', () => {
  it('attend 3 sessions', () => expect(adaptFresh(5, [1, 1])).toBe(5))
  it('réussi : plus de mots, jamais plus que les 5 mots d\'une scène', () => {
    expect(adaptFresh(4, [0.92, 0.9, 0.93])).toBe(5)
    expect(adaptFresh(3, [1, 0.97, 0.96])).toBe(5)
    expect(adaptFresh(5, [1, 0.97, 0.96])).toBe(5)
  })
  it('difficile : moins de mots, jamais sous 3', () => {
    expect(adaptFresh(5, [0.5, 0.55, 0.58])).toBe(4)
    expect(adaptFresh(5, [0.3, 0.4, 0.2])).toBe(3)
    expect(adaptFresh(4, [0.3, 0.4, 0.2])).toBe(3)
  })
  it('milieu : inchangé', () => expect(adaptFresh(5, [0.7, 0.8, 0.75])).toBe(5))
  it('garde les 3 dernières', () => expect(pushRecent([0.1, 0.2, 0.3], 0.9)).toEqual([0.2, 0.3, 0.9]))
})
