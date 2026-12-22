import { describe, expect, it } from 'vitest'
import { eclatPourClasses } from '../src/engine/verdict-fx'

describe('Éclat du bandeau de verdict (choix de Léo, 2026-12-22)', () => {
  it('se joue sur un juste simple, quelle que soit la base du bandeau', () => {
    expect(eclatPourClasses(['feedback', 'juste'])).toBe(true)
    expect(eclatPourClasses(['panel'])).toBe(true) // le panneau des conjugaisons sans modificateur = juste
  })
  it('ne se joue ni sur presque, ni sur faux, ni sur un abandon', () => {
    expect(eclatPourClasses(['feedback', 'presque'])).toBe(false)
    expect(eclatPourClasses(['feedback', 'faux'])).toBe(false)
    expect(eclatPourClasses(['panel', 'mid'])).toBe(false)
    expect(eclatPourClasses(['panel', 'bad'])).toBe(false)
    expect(eclatPourClasses(['feedback', 'abandon'])).toBe(false)
  })
  it('ne se joue pas sur « excellent », qui a déjà ses confettis', () => {
    expect(eclatPourClasses(['feedback', 'excellent'])).toBe(false)
    expect(eclatPourClasses(['panel', 'excellent'])).toBe(false)
  })
})
