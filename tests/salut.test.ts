import { describe, expect, it } from 'vitest'
import { dureeOuverture, ECLOSION, salut } from '../src/engine/salut'

describe('ouverture', () => {
  it('salue selon l’heure', () => {
    expect(salut(7)).toBe('salutMatin')
    expect(salut(11)).toBe('salutJour')
    expect(salut(17)).toBe('salutJour')
    expect(salut(18)).toBe('salutSoir')
    expect(salut(2)).toBe('salutSoir')
  })
  it('laisse le temps de lire le salut, et reste sous l’attente maximale de l’accueil (4 s, splash/fin.ts)', () => {
    expect(dureeOuverture(false)).toBeGreaterThan(ECLOSION + 1000)
    expect(dureeOuverture(false)).toBeLessThan(4000 - 500)
    expect(dureeOuverture(true)).toBeLessThan(1000)
  })
})
