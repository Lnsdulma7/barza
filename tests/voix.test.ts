import { describe, expect, it } from 'vitest'
import { LANGS } from '../src/engine/langs'
import { PHRASE_VOIX, savedVoice } from '../src/engine/voix'

describe('choix de la voix', () => {
  it('une phrase d\'essai pour chaque langue', () => {
    for (const l of LANGS) expect(PHRASE_VOIX[l].length).toBeGreaterThan(5)
  })
  it('la voix enregistrée n\'est reprise que si l\'appareil l\'a encore', () => {
    const list = [{ voiceURI: 'a' }, { voiceURI: 'b' }]
    expect(savedVoice(list, 'b')).toEqual({ voiceURI: 'b' })
    expect(savedVoice(list, 'zzz')).toBeUndefined()
    expect(savedVoice(list, undefined)).toBeUndefined()
  })
})

import { accentOf, accentsAvailable, firstOfAccent, flagOf, voiceKind } from '../src/engine/voix'
describe('accents des voix', () => {
  const list = [{ lang: 'en_GB', name: 'a', voiceURI: 'a' }, { lang: 'en-US', name: 'b', voiceURI: 'b' }, { lang: 'en-ZA', name: 'c', voiceURI: 'c' }]
  it('reconnaît la région, avec tiret ou souligné, selon la langue', () => {
    expect(accentOf(list[0], 'en')).toBe('GB')
    expect(accentOf(list[1], 'en')).toBe('US')
    expect(accentOf(list[2], 'en')).toBeUndefined()
    expect(accentOf({ lang: 'ro-MD' }, 'ro')).toBe('MD')
    expect(accentOf({ lang: 'ru-RU' }, 'ru')).toBeUndefined()
  })
  it('liste les accents présents dans l\'ordre d\'affichage', () => {
    expect(accentsAvailable(list, 'en')).toEqual(['US', 'GB'])
  })
  it('rien à choisir s\'il y a moins de deux accents', () => {
    expect(accentsAvailable([{ lang: 'es-ES' }, { lang: 'es-ES' }], 'es')).toEqual([])
    expect(accentsAvailable([{ lang: 'ru-RU' }], 'ru')).toEqual([])
  })
  it('prend la première voix de l\'accent préféré', () => {
    expect(firstOfAccent(list, 'GB', 'en')?.voiceURI).toBe('a')
    expect(firstOfAccent(list, 'AU', 'en')).toBeUndefined()
    expect(firstOfAccent(list, undefined, 'en')).toBeUndefined()
  })
  it('dessine le drapeau de la région', () => {
    expect(flagOf('GB')).toBe('🇬🇧')
    expect(flagOf('MD')).toBe('🇲🇩')
  })
  it('devine féminine ou masculine par le nom', () => {
    expect(voiceKind({ name: 'English female', voiceURI: 'x' })).toBe('f')
    expect(voiceKind({ name: 'x', voiceURI: 'en-us-x-iom-local#male_1' })).toBe('m')
    expect(voiceKind({ name: 'English', voiceURI: 'x' })).toBeUndefined()
  })
})
