import { describe, expect, it } from 'vitest'
import { autoTheme, cityOf, sunElevation } from '../src/engine/theme-auto'

describe('thème automatique', () => {
  it('Paris : midi de juin = soleil haut, minuit = Broderie', () => {
    const noon = new Date('2026-06-21T10:00:00Z') // midi solaire ≈ 11 h 50 UTC à Paris
    expect(sunElevation(noon, 48.86, 2.35)).toBeGreaterThan(55)
    expect(autoTheme(noon, 'paris')).toBe('ivoire')
    expect(autoTheme(new Date('2026-06-21T22:30:00Z'), 'paris')).toBe('broderie')
  })
  it('Paris : en décembre, nuit à 17 h 30 UTC mais jour à 8 h 30 locales (aube civile ≈ 7 h 30)', () => {
    expect(autoTheme(new Date('2026-12-17T07:42:00Z'), 'paris')).toBe('ivoire') // 8 h 42 à Paris
    expect(autoTheme(new Date('2026-12-17T20:00:00Z'), 'paris')).toBe('broderie')
    expect(autoTheme(new Date('2026-12-17T16:00:00Z'), 'paris')).toBe('ivoire') // 17 h : crépuscule civil jusqu'à ≈ 17 h 45
  })
  it('Chișinău : le crépuscule civil s’étend en été', () => {
    expect(autoTheme(new Date('2026-06-21T18:30:00Z'), 'chisinau')).toBe('ivoire') // 21 h 30 locales
    expect(autoTheme(new Date('2026-12-17T17:00:00Z'), 'chisinau')).toBe('broderie') // 19 h
  })
  it('ville inconnue : retombe sur Paris', () => {
    expect(cityOf('zzz').id).toBe('paris')
  })
})
