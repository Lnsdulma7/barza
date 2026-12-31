import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { allegerPack } from '../src/content/gloss-slim'
import { LANGS } from '../src/engine/langs'
import { BarzaDB } from '../src/db/db'
import { syncEmbeddedPacks } from '../src/db/reviews'
import { cardId } from '../src/engine/srs'
import type { Pack } from '../src/engine/content-types'

const pack = JSON.parse(readFileSync('content/packs/uk.core.a1.corps.json', 'utf8')) as Pack

describe('allègement des packs installés', () => {
  it('garde fr, en, la langue d’interface et la langue du pack ; retire les autres traductions des mots et des exemples', () => {
    const out = allegerPack(pack, 'es')
    const mot = out.items[0] as unknown as Record<string, unknown> & { examples: Record<string, unknown>[] }
    expect(mot.fr).toBeTruthy()
    expect(mot.en).toBeTruthy()
    expect(mot.es).toBeTruthy()
    for (const l of ['de', 'it', 'ru', 'pl']) { expect(mot[l]).toBeUndefined(); expect(mot.examples[0][l]).toBeUndefined() }
    expect(mot.examples[0].es).toBeTruthy()
    expect(mot.examples[0].text).toBeTruthy()
  })
  it('ne touche ni au texte appris, ni aux formes (forms.pl = pluriel), ni aux identifiants', () => {
    const avant = pack.items.find((i) => (i as { forms?: Record<string, string> }).forms?.pl) as unknown as { id: string; text: string; forms: Record<string, string> }
    const apres = allegerPack(pack, 'fr').items.find((i) => i.id === avant.id) as unknown as typeof avant
    expect(apres.forms).toEqual(avant.forms)
    expect(apres.text).toBe(avant.text)
  })
  it('ne modifie pas le pack d’origine et pèse nettement moins', () => {
    const avant = JSON.stringify(pack)
    const out = allegerPack(pack, 'fr')
    expect(JSON.stringify(pack)).toBe(avant)
    expect(JSON.stringify(out).length).toBeLessThan(avant.length * 0.7)
  })
  it('chaque langue des packs embarqués est dans la liste des langues de l’app (sinon son allègement serait oublié)', () => {
    const connues = new Set<string>(LANGS)
    const trouvees = new Set<string>()
    for (const f of readdirSync('content/packs').filter((n) => n.endsWith('.json')).slice(0, 4000)) {
      const lang = f.split('.')[0]
      if (/^[a-z]{2}$/.test(lang)) trouvees.add(lang)
    }
    for (const l of trouvees) expect(connues.has(l), l).toBe(true)
  })
  it('changer de langue d’interface réinstalle les mots avec les bonnes traductions, sans toucher aux cartes', async () => {
    const base = new BarzaDB('test-gloss-' + Math.random())
    const now = new Date('2026-12-31T10:00:00')
    await syncEmbeddedPacks([allegerPack(pack, 'es')], base, now, 'es')
    const id = pack.items[0].id
    const carte = await base.cards.get(cardId(id, 'rec'))
    const lu = async () => (await base.packs.get(pack.pack.id))!.data.items[0] as unknown as Record<string, unknown>
    expect((await lu()).es).toBeTruthy()
    expect((await lu()).de).toBeUndefined()
    await syncEmbeddedPacks([allegerPack(pack, 'de')], base, now, 'de')
    expect((await lu()).de).toBeTruthy()
    expect((await lu()).es).toBeUndefined()
    expect(await base.cards.get(cardId(id, 'rec'))).toEqual(carte)
  })
})
