import { describe, expect, it } from 'vitest'
import { habillageAt, saisonAt, saisonKey } from '../src/engine/saison'

const d = (y: number, m: number, j: number, h = 12) => new Date(y, m - 1, j, h)

describe('saisons de la scène du feu', () => {
  it('bascule le 1er mars, 1er juin, 1er septembre, 1er décembre à minuit', () => {
    expect(saisonAt(new Date(2027, 1, 28, 23, 59))).toBe('hiver')
    expect(saisonAt(new Date(2027, 2, 1, 0, 0))).toBe('printemps')
    expect(saisonAt(d(2027, 5, 31))).toBe('printemps')
    expect(saisonAt(d(2027, 6, 1))).toBe('ete')
    expect(saisonAt(d(2027, 8, 31))).toBe('ete')
    expect(saisonAt(d(2027, 9, 1))).toBe('automne')
    expect(saisonAt(d(2027, 11, 30))).toBe('automne')
    expect(saisonAt(d(2027, 12, 1))).toBe('hiver')
  })
  it("l'étoile des colinde reste jusqu'à Boboteaza (19 janvier)", () => {
    expect(habillageAt(d(2026, 12, 1))).toBe('hiver-colinde')
    expect(habillageAt(d(2027, 1, 19))).toBe('hiver-colinde')
    expect(habillageAt(d(2027, 1, 20))).toBe('hiver')
    expect(habillageAt(d(2027, 2, 29 - 1))).toBe('hiver')
    expect(habillageAt(d(2027, 4, 2))).toBe('printemps')
  })
  it("l'hiver garde la même clé de décembre à février", () => {
    expect(saisonKey(d(2026, 12, 17))).toBe('hiver:2026')
    expect(saisonKey(d(2027, 2, 10))).toBe('hiver:2026')
    expect(saisonKey(d(2027, 3, 1))).toBe('printemps:2027')
  })
})
