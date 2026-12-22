import { describe, expect, it } from 'vitest'
import { eclatPourTon } from '../src/engine/verdict-fx'

describe('Éclat du bandeau de verdict (choix de Léo, 2026-12-22)', () => {
  it('se joue sur un juste simple', () => {
    expect(eclatPourTon('juste')).toBe(true)
  })
  it('ne se joue ni sur presque, ni sur faux, ni sur un abandon', () => {
    expect(eclatPourTon('presque')).toBe(false)
    expect(eclatPourTon('faux')).toBe(false)
    expect(eclatPourTon('abandon')).toBe(false)
    expect(eclatPourTon(undefined)).toBe(false)
  })
  it('ne se joue pas sur « excellent », qui a déjà ses confettis', () => {
    expect(eclatPourTon('excellent')).toBe(false)
  })
  it('ne se joue pas quand l’écran compte un « presque » comme juste', () => {
    // Exercices de la session du jour : diacritiques oubliés, et tableau de conjugaison rempli sans les signes.
    expect(eclatPourTon('juste', true)).toBe(false)
  })
})
