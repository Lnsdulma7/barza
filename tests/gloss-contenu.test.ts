// Les gloses du contenu suivent la langue d'interface au démarrage (glossData) : une interface allemande lit les
// champs `de` des scènes et des histoires, avec l'anglais en secours.
import { afterEach, describe, expect, it, vi } from 'vitest'

async function sceneTexts(ui: string): Promise<string> {
  vi.resetModules()
  vi.stubGlobal('localStorage', { getItem: (k: string) => (k === 'storklang.uiLang' ? ui : null), setItem: () => {}, removeItem: () => {} })
  const { scenesOfLang } = await import('../src/db/jour-data')
  return JSON.stringify(await scenesOfLang('ro'))
}

afterEach(() => vi.unstubAllGlobals())

describe('gloses des scènes selon la langue d’interface', () => {
  it('de : lit les champs de', async () => {
    const out = await sceneTexts('de')
    expect(out).toMatch(/"fr":"[^"]*Gevatterin/)
  })
  it('fr : garde le français', async () => {
    const out = await sceneTexts('fr')
    expect(out).not.toMatch(/"fr":"[^"]*Gevatterin/)
  })
})
