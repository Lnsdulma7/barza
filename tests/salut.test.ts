import { describe, expect, it } from 'vitest'
import { dureeOuverture, losange, salut } from '../src/engine/salut'

describe('ouverture', () => {
  it('salue selon l’heure', () => {
    expect(salut(7)).toBe('Bună dimineața')
    expect(salut(11)).toBe('Bună ziua')
    expect(salut(17)).toBe('Bună ziua')
    expect(salut(18)).toBe('Bună seara')
    expect(salut(2)).toBe('Bună seara')
  })
  it('dessine un losange symétrique, du centre vers les bords', () => {
    const pts = losange()
    expect(pts.find((p) => p.x === 6 && p.y === 6)?.d).toBe(0)
    for (const p of pts) expect(pts.some((q) => q.x === 12 - p.x && q.y === p.y)).toBe(true)
    expect(Math.max(...pts.map((p) => p.d))).toBe(6)
  })
  it('dure 1,2 s, ou 0,3 s quand les animations sont réduites', () => {
    expect(dureeOuverture(false)).toBe(1200)
    expect(dureeOuverture(true)).toBe(300)
  })
})
