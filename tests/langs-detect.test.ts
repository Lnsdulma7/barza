import { describe, expect, it } from 'vitest'
import { detectUiLang } from '../src/engine/langs'

describe('detectUiLang', () => {
  it('prend la première langue du téléphone disponible en interface', () => {
    expect(detectUiLang(['fr-FR', 'en-US'])).toBe('fr')
    expect(detectUiLang(['en-GB'])).toBe('en')
    expect(detectUiLang(['pt-BR', 'fr'])).toBe('fr')
  })
  it('reconnaît les cinq langues ajoutées en v0.276.0, avec leur région', () => {
    expect(detectUiLang(['de-CH', 'fr'])).toBe('de')
    expect(detectUiLang(['es-MX'])).toBe('es')
    expect(detectUiLang(['it'])).toBe('it')
    expect(detectUiLang(['ru-MD'])).toBe('ru')
    expect(detectUiLang(['ro-MD'])).toBe('ro')
  })
  it('passe à l’anglais quand aucune langue du téléphone n’existe en interface', () => {
    expect(detectUiLang(['pt-BR'])).toBe('en')
    expect(detectUiLang(['ja', 'ko'])).toBe('en')
  })
  it('garde le français quand le téléphone ne donne rien', () => {
    expect(detectUiLang([])).toBe('fr')
  })
})
