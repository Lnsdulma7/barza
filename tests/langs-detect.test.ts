import { describe, expect, it } from 'vitest'
import { detectUiLang } from '../src/engine/langs'

describe('detectUiLang', () => {
  it('prend la première langue du téléphone disponible en interface', () => {
    expect(detectUiLang(['fr-FR', 'en-US'])).toBe('fr')
    expect(detectUiLang(['en-GB'])).toBe('en')
    expect(detectUiLang(['pt-BR', 'fr'])).toBe('fr')
  })
  it('passe à l’anglais quand aucune langue du téléphone n’existe en interface', () => {
    expect(detectUiLang(['pt-BR'])).toBe('en')
    expect(detectUiLang(['ja', 'ko'])).toBe('en')
  })
  it('garde le français quand le téléphone ne donne rien', () => {
    expect(detectUiLang([])).toBe('fr')
  })
})
