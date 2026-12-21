import { describe, expect, it } from 'vitest'
import { setUiLang } from '../src/engine/langs'
import { chestLabel, chestOrigin } from '../src/engine/objets'
import { tParts } from '../src/i18n/helpers'

describe('libellés de coffres recomposés', () => {
  it('reprend le libellé enregistré quand le coffre n’a pas de meta (coffres d’avant la v0.120)', () => {
    expect(chestLabel({ label: 'Coffre de Soroca', origin: 'x' } as never)).toBe('Coffre de Soroca')
    expect(chestOrigin({ label: 'x', origin: 'Gagné contre Zmeul' } as never)).toBe('Gagné contre Zmeul')
  })
  it('recompose le libellé et l’origine depuis meta', () => {
    setUiLang('fr')
    const c = { label: 'ancien', origin: 'ancien', meta: { kind: 'boss' as const, ville: 'Soroca', boss: 'Zmeul' } }
    expect(chestLabel(c)).toBe('Coffre de Soroca')
    expect(chestOrigin(c)).toBe('Gagné contre Zmeul')
    expect(chestOrigin({ origin: '', meta: { kind: 'serie', n: 7 } })).toBe('7 jours de série')
    expect(chestOrigin({ origin: '', meta: { kind: 'serie', n: 1 } })).toBe('1 jour de série')
  })
})

describe('tParts', () => {
  it('découpe un message autour de ses variables mises en valeur, dans l’ordre de la phrase', () => {
    setUiLang('fr')
    const parts = tParts('goalSheet.converti.phrase', { cartes: '12 cartes', xp: '120 XP' })
    expect(parts.filter((p) => p.slot).map((p) => p.text)).toEqual(['12 cartes', '120 XP'])
    expect(parts.map((p) => p.text).join('')).toBe('Ton objectif de 12 cartes est devenu 120 XP. Révisions, quiz, grammaire et conjugaisons comptent tous.')
  })
})
