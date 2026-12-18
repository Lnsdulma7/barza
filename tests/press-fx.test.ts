import { describe, expect, it } from 'vitest'
import { braiseSound, pressKind, verreChantant, BRAISE_VIBRATION } from '../src/engine/press-fx'

const t = (classes: string[], o: Partial<{ tag: string; disabled: boolean; fx: string | null }> = {}) => ({ classes, tag: o.tag ?? 'button', disabled: o.disabled ?? false, fx: o.fx ?? null })

describe('animations au toucher', () => {
  it('Braise sur les boutons marqués, même s\'ils sont aussi .btn', () => {
    expect(pressKind(t(['btn', 'block', 'braise']))).toBe('braise')
    expect(pressKind(t(['cta', 'braise']))).toBe('braise')
  })
  it('Pli sur les autres .btn, secondaires compris', () => {
    expect(pressKind(t(['btn', 'block']))).toBe('pli')
    expect(pressKind(t(['btn', 'secondary']))).toBe('pli')
    expect(pressKind(t(['btn'], { tag: 'a' }))).toBe('pli')
  })
  it('Lueur sur les lettres, les choix et les mots à remettre', () => {
    expect(pressKind(t(['letter']))).toBe('lueur')
    expect(pressKind(t(['choice']))).toBe('lueur')
    expect(pressKind(t(['tile']))).toBe('lueur')
    // Une tuile-lien (accueil, voyage) n'est pas une réponse.
    expect(pressKind(t(['tile'], { tag: 'a' }))).toBeNull()
  })
  it('rien sur un bouton désactivé, coupé ou ordinaire', () => {
    expect(pressKind(t(['btn', 'braise'], { disabled: true }))).toBeNull()
    expect(pressKind(t(['btn'], { fx: 'aucun' }))).toBeNull()
    expect(pressKind(t(['icon']))).toBeNull()
  })
  it('son de récompense seulement avec data-fx="recompense"', () => {
    expect(braiseSound(t(['braise'], { fx: 'recompense' }))).toBe('recompense')
    expect(braiseSound(t(['braise']))).toBe('lecon')
  })
  it('Verre chantant : note tenue douce, quinte en plus pour une récompense', () => {
    const l = verreChantant('lecon'), r = verreChantant('recompense')
    expect(l.every((v) => v.attack >= 0.1)).toBe(true) // attaque douce, pas de « bip »
    expect(l.map((v) => v.midi)).toEqual([72, 72])
    expect(r.map((v) => v.midi)).toEqual([72, 72, 79])
    expect(BRAISE_VIBRATION.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(30)
  })
})

describe('verre des trophées (v0.47)', () => {
  it('une note de plus par palier, la quinte basse en plus pour l’or', async () => {
    const { verreTrophee } = await import('../src/engine/press-fx')
    expect(verreTrophee(1).map((v) => v.midi)).toEqual([72])
    expect(verreTrophee(2).map((v) => v.midi)).toEqual([72, 76])
    expect(verreTrophee(3).map((v) => v.midi)).toEqual([72, 76, 79, 67])
  })
})
