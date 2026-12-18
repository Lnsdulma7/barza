import { describe, expect, it } from 'vitest'
import { palierOf, winsToNext } from '../src/engine/palier'
import { buildDrum, buildRecette, buildCosuri, COSURI_BY_PALIER, HORA_PAIRS_BY_PALIER, walk } from '../src/engine/bonus'
import { buildMarche } from '../src/engine/minijeu'
import { seededRng } from '../src/engine/quiz'

describe('paliers', () => {
  it('monte après 2 victoires, plafonné à 4', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 20].map(palierOf)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 4])
  })
  it('victoires restantes', () => {
    expect([0, 1, 2, 6].map(winsToNext)).toEqual([2, 1, 2, 0])
  })
  it('drum : plus de tronçons à chaque palier, toujours dans la grille', () => {
    for (const p of [1, 2, 3, 4] as const) {
      for (let s = 1; s < 30; s++) {
        const rs = buildDrum(seededRng(s), p)
        expect(rs).toHaveLength(5)
        for (const r of rs) expect(walk(r.start, r.legs)).toEqual(r.end)
      }
    }
    expect(buildDrum(seededRng(1), 4)[4].legs.length).toBeGreaterThanOrEqual(3)
    expect(buildDrum(seededRng(1), 1)[4].legs.length).toBeLessThanOrEqual(2)
  })
  it('plăcinte : nombre d’ingrédients et quantités selon le palier', () => {
    expect(buildRecette(seededRng(3), 5, 1).wants).toHaveLength(1)
    expect(buildRecette(seededRng(3), 5, 1).wants.every((w) => w.n <= 3)).toBe(true)
    expect(buildRecette(seededRng(3), 0, 4).wants).toHaveLength(3)
  })
  it('coșuri et hora : plus de cartes avec le palier', () => {
    expect(COSURI_BY_PALIER).toEqual([8, 10, 12, 14])
    expect(HORA_PAIRS_BY_PALIER).toEqual([4, 6, 8, 10])
    expect(buildCosuri(seededRng(2), 4)).toHaveLength(14)
  })
  it('marché : prix plus petits au palier 1', () => {
    expect(buildMarche(seededRng(4), 8, 1).every((c) => c.price <= 40)).toBe(true)
  })
})
