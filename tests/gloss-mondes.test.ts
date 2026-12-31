// Interface polonaise, cours d'anglais : aucun texte du monde anglais ne doit rester en français. Le même chemin sert à
// toutes les langues d'interface (es, de, it, ru) : ces contenus sont traduits à l'import, selon les copies locales.
import { beforeAll, describe, expect, it, vi } from 'vitest'
import scenesBrutes from '../content/scenes/scenes-en-1.json'
import histoiresBrutes from '../content/histoires/histoires-en-1.json'
import calendrierBrut from '../content/fetes/calendrier.en.json'
import skinsBruts from '../content/fetes/skins.en.json'

describe('contenus du monde anglais dans une interface polonaise', () => {
  beforeAll(() => {
    const memoire = new Map([['storklang.uiLang', 'pl'], ['storklang.targetLang', 'en']])
    vi.stubGlobal('localStorage', { getItem: (k: string) => memoire.get(k) ?? null, setItem: (k: string, v: string) => memoire.set(k, v), removeItem: () => {} })
    vi.resetModules()
    return () => {
      vi.unstubAllGlobals()
      vi.resetModules()
    }
  })

  it('scènes, histoires, calendrier et skins', async () => {
    const { SCENES } = await import('../src/db/jour-data')
    const { STORIES, storiesReady } = await import('../src/db/histoires-data')
    await storiesReady
    const { FETES } = await import('../src/db/fetes-data')
    const { SKIN_DEFS } = await import('../src/db/objets-data')
    expect(SCENES[0].lines[0].fr).toBe(scenesBrutes.scenes[0].lines[0].pl)
    expect(STORIES[0].blocks[0].fr).toBe(histoiresBrutes.stories[0].blocks[0].pl)
    expect((FETES[0] as unknown as { fr: string }).fr).toBe(calendrierBrut.fetes[0].pl)
    expect((SKIN_DEFS[0] as unknown as { fr: string }).fr).toBe(skinsBruts.skins[0].pl)
  })

  it('dialogue de défi des boss', async () => {
    const { WORLD_QUETE } = await import('../src/db/world-all')
    const { defiDialogue } = await import('../src/engine/quete')
    const ligne = WORLD_QUETE.cities[0].superBoss.lines.defi as { pl?: string }
    expect(ligne.pl).toBeTruthy()
    expect(defiDialogue(WORLD_QUETE, WORLD_QUETE.cities[0].superBoss)[0].fr).toBe(ligne.pl)
  })

  it('packs d’examen', async () => {
    const { loadExamPacks } = await import('../src/content/examen')
    const { packsOfLang } = await import('../src/engine/packs')
    const bruts = await loadExamPacks()
    const items = (packs: unknown) => (packs as { items: { examples?: { fr: string; pl?: string }[] }[] }[]).flatMap((p) => p.items.flatMap((i) => i.examples ?? []))
    const attendus = items(bruts).map((e) => e.pl)
    expect(attendus.length).toBeGreaterThan(0)
    expect(items(packsOfLang(bruts, 'en')).map((e) => e.fr)).toEqual(attendus)
  })
})
