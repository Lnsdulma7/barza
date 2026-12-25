import { describe, expect, it } from 'vitest'
import { cardsMinutes, currentStep, lessonOfDay, reviewTotals, stepsDone } from '../src/engine/escalier'

describe('escalier', () => {
  it('ouvre la première marche non faite', () => {
    expect(currentStep([false, false, false])).toBe(0)
    expect(currentStep([true, false, false])).toBe(1)
    expect(currentStep([true, false, true])).toBe(1)
    expect(currentStep([true, true, true])).toBe(3)
    expect(currentStep([])).toBe(0)
  })

  it('compte les marches faites', () => {
    expect(stepsDone([true, false, true])).toBe(2)
  })

  it('garde la leçon choisie dans la journée', () => {
    const known = (id: string) => id !== 'disparue'
    expect(lessonOfDay({ day: '2026-12-19', id: 'a' }, '2026-12-19', 'b', known)).toBe('a')
    expect(lessonOfDay({ day: '2026-12-18', id: 'a' }, '2026-12-19', 'b', known)).toBe('b')
    expect(lessonOfDay({ day: '2026-12-19', id: 'disparue' }, '2026-12-19', 'b', known)).toBe('b')
    expect(lessonOfDay(undefined, '2026-12-19', undefined, known)).toBeUndefined()
  })

  it('estime la durée des cartes', () => {
    expect(cardsMinutes(0)).toBe(1)
    expect(cardsMinutes(22)).toBe(9)
  })

  it('annonce le même total sur l\u2019accueil et sur Réviser', () => {
    expect(reviewTotals(14, 1, 3)).toEqual({ total: 18, minutes: 11 })
    expect(reviewTotals(0, 0, 0)).toEqual({ total: 0, minutes: 0 })
    expect(reviewTotals(1, 0, 0).minutes).toBe(1)
  })
})
