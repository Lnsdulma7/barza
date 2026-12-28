import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { acceptedFr, recallVerdict, suggestedGrade } from '../src/engine/recall'
import type { CardItem } from '../src/engine/packs'

const mk = (text: string, fr: string, alt?: string[]) => ({ id: 'x', type: 'vocab', text, fr, alt: alt?.map((t) => ({ text: t })) }) as unknown as CardItem

describe('rappel actif', () => {
  it('accepte la traduction française avec ou sans article', () => {
    const it = mk('tată', 'le père')
    expect(recallVerdict('rec', it, 'le père')).toBe('juste')
    expect(recallVerdict('rec', it, 'père')).toBe('juste')
    expect(recallVerdict('rec', it, 'mère')).toBe('faux')
  })
  it('accepte chaque alternative et ignore les parenthèses', () => {
    expect(acceptedFr('manger (un repas) ; se nourrir')).toContain('se nourrir')
    expect(recallVerdict('rec', mk('a mânca', 'manger (un repas)'), 'manger')).toBe('juste')
  })
  it('production : « a mânca » accepte « mânca », et l\'absence de diacritiques est « presque juste »', () => {
    const it = mk('a mânca', 'manger')
    expect(recallVerdict('prod', it, 'a mânca')).toBe('juste')
    expect(recallVerdict('prod', it, 'mânca')).toBe('juste')
    expect(recallVerdict('prod', it, 'a manca')).toBe('presque')
    expect(recallVerdict('prod', it, 'a bea')).toBe('faux')
  })
  it("accepte l'article ajouté ou omis, sans confondre avec le début d'un mot", () => {
    expect(recallVerdict('rec', mk('tort', 'gâteau'), 'le gâteau')).toBe('juste')
    expect(recallVerdict('rec', mk('câini', 'les chiens'), 'chiens')).toBe('juste')
    expect(recallVerdict('rec', mk('a spăla', 'laver'), 'ver')).toBe('faux')
    expect(recallVerdict('rec', mk('a mânca', 'to eat'), 'eat')).toBe('juste')
    expect(recallVerdict('rec', mk('urare', 'vœu'), 'voeu')).toBe('juste')
    expect(recallVerdict('rec', mk('x', 'Saint-Sylvestre'), 'saint sylvestre')).toBe('juste')
  })
  it('réponse vide = faux', () => {
    expect(recallVerdict('rec', mk('tată', 'père'), '  ')).toBe('faux')
  })
  it('note suggérée : jamais Facile d\'office', () => {
    expect(suggestedGrade('juste')).toBe(Rating.Good)
    expect(suggestedGrade('presque')).toBe(Rating.Hard)
    expect(suggestedGrade('faux')).toBe(Rating.Again)
  })
})

import { State } from 'ts-fsrs'
import { longPauseCounts } from '../src/engine/progress'

describe('rétention après longue pause', () => {
  const d = (day: number) => new Date(2026, 0, day)
  const e = (cardId: string, day: number, rating: number, stateBefore = State.Review) => ({ cardId, reviewedAt: d(day), rating, stateBefore }) as never
  it('ne compte que les rappels faits 21 jours ou plus après la révision précédente', () => {
    const log = [e('a#rec', 1, Rating.Good, State.New), e('a#rec', 5, Rating.Good), e('a#rec', 28, Rating.Good), e('b#rec', 1, Rating.Good, State.New), e('b#rec', 30, Rating.Again)]
    expect(longPauseCounts(log)).toEqual({ reviewed: 2, recalled: 1 })
  })
  it('une carte revue la veille n\'entre jamais dans le calcul', () => {
    expect(longPauseCounts([e('a#rec', 1, Rating.Good, State.New), e('a#rec', 2, Rating.Good)])).toEqual({ reviewed: 0, recalled: 0 })
  })
})
