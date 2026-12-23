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
