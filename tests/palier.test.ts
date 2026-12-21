import { describe, expect, it } from 'vitest'
import { palierOf, winsToNext } from '../src/engine/palier'
import { buildMarche } from '../src/engine/minijeu'
import { seededRng } from '../src/engine/quiz'

describe('paliers', () => {
  it('monte après 2 victoires, plafonné à 4', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 20].map(palierOf)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 4])
  })
  it('victoires restantes', () => {
    expect([0, 1, 2, 6].map(winsToNext)).toEqual([2, 1, 2, 0])
  })
  it('marché : prix plus petits au palier 1', () => {
    expect(buildMarche(seededRng(4), 8, 1).every((c) => c.price <= 40)).toBe(true)
  })
})
