import { describe, expect, it } from 'vitest'
import { momentAt, moldovaOffsetMinutes, sunMinutesMoldova } from '../src/engine/moment'

const at = (iso: string) => new Date(iso) // heure locale du test (sans fuseau) : getHours() lit cette heure

describe('moment de la journée (scène de l’accueil)', () => {
  it('lever et coucher à Chișinău : ordres de grandeur en hiver et en été', () => {
    const hiver = sunMinutesMoldova(new Date(Date.UTC(2026, 11, 16, 12)))
    expect(hiver.rise / 60).toBeGreaterThan(7)
    expect(hiver.rise / 60).toBeLessThan(8)
    expect(hiver.set / 60).toBeGreaterThan(16)
    expect(hiver.set / 60).toBeLessThan(17.3)
    const ete = sunMinutesMoldova(new Date(Date.UTC(2026, 5, 21, 12)))
    expect(ete.rise / 60).toBeGreaterThan(5)
    expect(ete.rise / 60).toBeLessThan(6.2)
    expect(ete.set / 60).toBeGreaterThan(20.5)
    expect(ete.set / 60).toBeLessThan(21.8)
  })

  it('heure d’été de Moldavie : UTC+3 de fin mars à fin octobre, UTC+2 sinon', () => {
    expect(moldovaOffsetMinutes(new Date(Date.UTC(2026, 11, 16)))).toBe(120)
    expect(moldovaOffsetMinutes(new Date(Date.UTC(2026, 6, 15)))).toBe(180)
    expect(moldovaOffsetMinutes(new Date(Date.UTC(2026, 2, 28)))).toBe(120)
    expect(moldovaOffsetMinutes(new Date(Date.UTC(2026, 2, 30)))).toBe(180)
  })

  it('quatre moments dans une journée d’hiver', () => {
    expect(momentAt(at('2026-12-16T03:00:00'))).toBe('nuit')
    expect(momentAt(at('2026-12-16T07:30:00'))).toBe('aube')
    expect(momentAt(at('2026-12-16T11:00:00'))).toBe('jour')
    expect(momentAt(at('2026-12-16T16:30:00'))).toBe('soir')
    expect(momentAt(at('2026-12-16T21:00:00'))).toBe('nuit')
  })

  it('quatre moments dans une journée d’été', () => {
    expect(momentAt(at('2026-06-21T02:00:00'))).toBe('nuit')
    expect(momentAt(at('2026-06-21T05:30:00'))).toBe('aube')
    expect(momentAt(at('2026-06-21T13:00:00'))).toBe('jour')
    expect(momentAt(at('2026-06-21T20:30:00'))).toBe('soir')
    expect(momentAt(at('2026-06-21T23:30:00'))).toBe('nuit')
  })

  it('la nuit englobe minuit', () => {
    expect(momentAt(at('2026-12-16T00:00:00'))).toBe('nuit')
    expect(momentAt(at('2026-12-16T23:59:00'))).toBe('nuit')
  })
})
