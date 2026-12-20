import { describe, expect, it } from 'vitest'
import { BRAISE_ORIGINE, braisePalette, hasHue, isRed, parseRgb, toHsl } from '../src/engine/braise-color'
import { PAIRE_NOTES, pairVoice } from '../src/engine/press-fx'

describe('Braise à la couleur du bouton', () => {
  it('les rouges gardent la Braise d’origine', () => {
    expect(isRed([196, 64, 47])).toBe(true) // corail #c4402f
    expect(isRed([214, 58, 44])).toBe(true) // rouge #d63a2c
    expect(braisePalette([196, 64, 47])).toBe(BRAISE_ORIGINE)
  })
  it('le vert clair du Jeu du jour donne une flamme verte lumineuse', () => {
    const rgb = [169, 221, 176] as const // --vigne-text
    expect(isRed(rgb)).toBe(false)
    const p = braisePalette(rgb)
    expect(p.red).toBe(false)
    const h = toHsl(rgb)[0]
    expect(p.mid).toContain(`hsla(${Math.round(h)},`)
    expect(p.core).toMatch(/,93%/) // cœur très clair
  })
  it('violet, ocre et bleu ne sont pas rouges et gardent leur teinte', () => {
    for (const rgb of [[106, 74, 146], [224, 154, 53], [47, 111, 150]] as const) {
      expect(isRed(rgb)).toBe(false)
      expect(braisePalette(rgb).red).toBe(false)
    }
    expect(braisePalette([224, 154, 53]).mid).toContain('hsla(35,')
  })
  it('un gris ou un blanc n’a pas de teinte, couleur inconnue = Braise d’origine', () => {
    expect(hasHue([255, 253, 248])).toBe(false)
    expect(braisePalette(null)).toBe(BRAISE_ORIGINE)
  })
  it('lit rgb, rgba et hex', () => {
    expect(parseRgb('rgb(88, 184, 63)')).toEqual({ rgb: [88, 184, 63], a: 1 })
    expect(parseRgb('rgba(88, 184, 63, 0)')?.a).toBe(0)
    expect(parseRgb('rgb(88 184 63 / 50%)')?.a).toBe(0.5)
    expect(parseRgb('#6A4A92')?.rgb).toEqual([106, 74, 146])
    expect(parseRgb('#fff')?.rgb).toEqual([255, 255, 255])
    expect(parseRgb('color-mix(in srgb, red, blue)')).toBeNull()
  })
})

describe('Note de verre d’une paire trouvée', () => {
  it('une seule note, plus haute à chaque paire, qui reboucle après six', () => {
    expect(pairVoice(0)).toHaveLength(1)
    const m = [0, 1, 2, 3, 4, 5].map((k) => pairVoice(k)[0].midi)
    expect(m).toEqual([...PAIRE_NOTES])
    expect([...m].sort((a, b) => a - b)).toEqual(m)
    expect(pairVoice(6)[0].midi).toBe(PAIRE_NOTES[0])
  })
})
