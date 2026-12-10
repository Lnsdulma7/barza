import { describe, expect, it } from 'vitest'
import { EXCELLENT, EXCELLENT_COMBO, MISS, PRAISE, verdictTitle } from '../src/engine/praise'
import { seededRng } from '../src/engine/quiz'
import { allyPitch, voiceForGender } from '../src/ui/speech'

describe('titres de correction variés (2026-12-10)', () => {
  it('varie les félicitations sans répéter deux fois de suite', () => {
    const rng = seededRng(4)
    const seen = Array.from({ length: 30 }, () => verdictTitle('juste', 1, { rng }).text)
    expect(new Set(seen).size).toBeGreaterThan(4)
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1])
    expect(seen.every((t) => PRAISE.includes(t))).toBe(true)
    expect(seen).not.toContain(EXCELLENT)
  })
  it('« Excellent » seulement en combo, ton violet', () => {
    expect(verdictTitle('juste', EXCELLENT_COMBO - 1).tone).toBe('juste')
    expect(verdictTitle('juste', EXCELLENT_COMBO)).toEqual({ text: EXCELLENT, tone: 'excellent' })
  })
  it('erreurs variées, « Je ne sais pas » à part', () => {
    expect(MISS).toContain(verdictTitle('faux', 0).text)
    expect(verdictTitle('faux', 0, { gaveUp: true }).tone).toBe('abandon')
    expect(verdictTitle('presque', 3).tone).toBe('presque')
  })
  it('les formules roumaines sont marquées lang=ro', () => {
    const rng = seededRng(1)
    for (let i = 0; i < 40; i++) {
      const t = verdictTitle('juste', 1, { rng })
      expect(t.lang === 'ro').toBe(t.text === 'Bine!' || t.text === 'Foarte bine!')
    }
  })
})

describe('voix des alliés', () => {
  const v = (name: string, lang = 'ro-RO') => ({ name, voiceURI: name, lang })
  it('prend une voix d’homme si l’appareil en a une', () => {
    expect(voiceForGender([v('Google română'), v('Romanian male')], 'm')?.name).toBe('Romanian male')
    expect(voiceForGender([v('Google română')], 'm')).toBeUndefined()
    expect(voiceForGender([v('English male', 'en-US')], 'm')).toBeUndefined()
  })
  it('sinon garde la hauteur grave du fichier', () => {
    expect(allyPitch(0.5, 'm', false)).toBe(0.5)
    expect(allyPitch(0.5, 'm', true)).toBe(1)
    expect(allyPitch(1.15, 'f', false)).toBe(1.15)
  })
})
