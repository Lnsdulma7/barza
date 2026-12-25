import { describe, expect, it } from 'vitest'
import { hauteurA, imageA, T, type Segments } from '../src/ui/plus/bienvenue/deroule'

const SEGMENTS: Segments = { boule: [0, 11], deplie: [11, 8], gloire: [19, 24], recoit: [43, 10], saut: [53, 18], danse: [71, 48] }

describe('bienvenue dans Plus : déroulé', () => {
  it('avant et à l’explosion, Barza est en boule', () => {
    expect(imageA(SEGMENTS, 0)).toBe(0)
    expect(imageA(SEGMENTS, T.boum + 0.05)).toBeGreaterThanOrEqual(0)
    expect(imageA(SEGMENTS, T.deplie - 0.001)).toBeLessThan(11)
  })
  it('chaque mouvement commence sur sa première image', () => {
    expect(imageA(SEGMENTS, T.deplie)).toBe(11)
    expect(imageA(SEGMENTS, T.gloire)).toBe(19)
    expect(imageA(SEGMENTS, T.recoit)).toBe(43)
    expect(imageA(SEGMENTS, T.saut)).toBe(53)
    expect(imageA(SEGMENTS, T.danse)).toBe(71)
  })
  it('la danse tourne en boucle sur ses 48 images', () => {
    const k = (n: number) => imageA(SEGMENTS, T.danse + n / 24)
    expect(k(48)).toBe(71)
    expect(k(49)).toBe(72)
    for (let n = 0; n < 200; n++) expect(k(n)).toBeLessThan(119)
  })
  it('il se pose sur les nuages à l’instant prévu, puis ne passe jamais sous le sol', () => {
    expect(hauteurA(T.sol)).toBeCloseTo(0, 5)
    for (let t = 0; t < 12; t += 0.02) expect(hauteurA(t)).toBeGreaterThanOrEqual(0)
  })
})
