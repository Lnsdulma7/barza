import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { packsManifest } from '../scripts/packs-manifest'
import { chargeursDeLangue, packsParLots } from '../src/content/embedded'
import { GLOSS_SLIM_VERSION } from '../src/content/gloss-slim'
import { BarzaDB } from '../src/db/db'
import { ecrireEmpreintes, empreinteInstallee, lireEmpreintes, oublierEmpreintes } from '../src/db/packs-sync'
import { installEmbeddedPacks, packsARecopier } from '../src/db/reviews'
import { collectEvents } from '../src/db/xp-data'
import type { Pack } from '../src/engine/content-types'

const FICHIERS = readdirSync('content/packs').filter((n) => n.endsWith('.json'))
const pack = JSON.parse(readFileSync('content/packs/fr.core.a1.corps.json', 'utf8').toString()) as Pack
// En test, le mini jeu de démonstration (content/demo) s'ajoute aux packs : il n'a pas de langue et n'est pas dans le manifeste.
const reels = (ids: Iterable<string>) => [...ids].filter((id) => FICHIERS.includes(`${id}.json`))
let n = 0
const nouvelleBase = () => new BarzaDB(`packs-sync-${n++}`)

describe('empreintes des packs (build)', () => {
  it('un pack = une empreinte, clé = identifiant du pack', () => {
    const m = packsManifest()
    expect(Object.keys(m).sort()).toEqual(FICHIERS.map((f) => f.replace(/\.json$/, '')).sort())
    expect(Object.values(m).every((h) => /^[\w-]{10}$/.test(h))).toBe(true)
  })
  it('stable d’un calcul à l’autre, et différente quand le contenu change', () => {
    const m = packsManifest()
    expect(packsManifest()).toEqual(m)
    const a = m['fr.core.a1.corps']
    expect(a).toBeTruthy()
    expect(new Set(Object.values(m)).size).toBeGreaterThan(FICHIERS.length * 0.99)
  })
  it('l’identifiant de chaque pack est le nom de son fichier (les empreintes sont cherchées par identifiant)', () => {
    for (const f of FICHIERS.slice(0, 300)) expect(JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')).pack.id).toBe(f.replace(/\.json$/, ''))
  })
})

describe('chargeurs d’une seule langue', () => {
  it('le français ne charge que ses packs', async () => {
    const ids = reels((await chargeursDeLangue('fr')).keys())
    expect(ids.length).toBeGreaterThan(20)
    expect(ids.every((id) => id.startsWith('fr.'))).toBe(true)
  })
  it('le roumain (packs « core ») ne charge pas les autres langues', async () => {
    const ids = reels((await chargeursDeLangue('ro')).keys())
    expect(ids.length).toBeGreaterThan(20)
    expect(ids.every((id) => id.startsWith('core.'))).toBe(true)
  })
  it('le japonais, le coréen et le chinois passent par leur table à part', async () => {
    for (const l of ['ja', 'ko', 'zh'] as const) {
      const ids = reels((await chargeursDeLangue(l)).keys())
      expect(ids.length).toBeGreaterThan(50)
      expect(ids.every((id) => id.startsWith(`${l}.`))).toBe(true)
    }
  })
  it('chaque pack du disque est chargé par exactement une langue', async () => {
    const langues = ['ro', 'en', 'fr', 'es', 'de', 'it', 'ru', 'pl', 'el', 'uk', 'sw', 'ja', 'zh', 'ko'] as const
    const tous = (await Promise.all(langues.map((l) => chargeursDeLangue(l)))).flatMap((m) => reels(m.keys()))
    expect(tous.sort()).toEqual(FICHIERS.map((f) => f.replace(/\.json$/, '')).sort())
  })
  it('les packs se chargent par lots, dans l’ordre demandé', async () => {
    const chargeurs = await chargeursDeLangue('fr')
    const ids = [...chargeurs.keys()].slice(0, 5)
    const lots: string[][] = []
    for await (const lot of packsParLots(ids, chargeurs, 2)) lots.push(lot.map((p) => p.pack.id))
    expect(lots.map((l) => l.length)).toEqual([2, 2, 1])
    expect(lots.flat()).toEqual(ids)
  })
})

describe('quels packs recopier', () => {
  let base: BarzaDB
  beforeEach(() => { base = nouvelleBase() })
  const attendues = (h: string | undefined) => new Map([[pack.pack.id, h]])

  it('pack absent de la base : à recopier', async () => {
    expect(await packsARecopier(attendues('h1'), { [pack.pack.id]: 'h1' }, base)).toEqual([pack.pack.id])
  })
  it('pack en base avec la bonne empreinte : rien à faire', async () => {
    await installEmbeddedPacks([pack], base, new Date(), 'fr', true)
    expect(await packsARecopier(attendues('h1'), { [pack.pack.id]: 'h1' }, base)).toEqual([])
  })
  it('empreinte changée, inconnue ou jamais notée : à recopier', async () => {
    await installEmbeddedPacks([pack], base, new Date(), 'fr', true)
    expect(await packsARecopier(attendues('h2'), { [pack.pack.id]: 'h1' }, base)).toEqual([pack.pack.id])
    expect(await packsARecopier(attendues(undefined), { [pack.pack.id]: 'h1' }, base)).toEqual([pack.pack.id])
    expect(await packsARecopier(attendues('h1'), {}, base)).toEqual([pack.pack.id])
  })
  it('l’empreinte dépend du contenu, de la langue d’interface et de la version de l’allègement', () => {
    expect(empreinteInstallee('h', 'fr')).not.toBe(empreinteInstallee('h', 'es'))
    expect(empreinteInstallee('h', 'fr')).not.toBe(empreinteInstallee('g', 'fr'))
    expect(empreinteInstallee('h', 'fr')).toContain(`s${GLOSS_SLIM_VERSION}`)
  })
  it('un pack dont le contenu a changé sans changer de version est réécrit avec « forcer », pas sans', async () => {
    await installEmbeddedPacks([pack], base, new Date(), 'fr', true)
    const modifie = structuredClone(pack)
    modifie.items[0] = { ...modifie.items[0], text: 'modifié' } as never
    await installEmbeddedPacks([modifie], base, new Date(), 'fr')
    expect(((await base.packs.get(pack.pack.id))!.data.items[0] as { text: string }).text).not.toBe('modifié')
    await installEmbeddedPacks([modifie], base, new Date(), 'fr', true)
    expect(((await base.packs.get(pack.pack.id))!.data.items[0] as { text: string }).text).toBe('modifié')
  })
  it('un pack importé plus récent n’est jamais écrasé, même avec « forcer »', async () => {
    const recent = structuredClone(pack)
    recent.pack.version = '99.0.0'
    await base.packs.put({ id: recent.pack.id, version: '99.0.0', source: 'importé', installedAt: new Date(), data: recent })
    await installEmbeddedPacks([pack], base, new Date(), 'fr', true)
    expect((await base.packs.get(pack.pack.id))!.version).toBe('99.0.0')
  })
})

describe('empreintes notées sur le téléphone', () => {
  it('s’écrivent, se relisent et s’oublient (importation d’une sauvegarde)', () => {
    const mem = new Map<string, string>()
    globalThis.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) } as unknown as Storage
    expect(lireEmpreintes()).toEqual({})
    ecrireEmpreintes({ a: 'x' })
    expect(lireEmpreintes()).toEqual({ a: 'x' })
    oublierEmpreintes()
    expect(lireEmpreintes()).toEqual({})
    mem.set('barza.packs-hashes', 'pas du json')
    expect(lireEmpreintes()).toEqual({})
  })
})

describe('XP d’une langue dont les packs ne sont pas installés (sauvegarde importée sur un appareil neuf)', () => {
  it('garde le niveau des mots d’après les packs embarqués', async () => {
    const c1 = JSON.parse(readFileSync('content/packs/fr.core.c1.adjectifs-soutenus.json', 'utf8')) as Pack
    const itemId = (c1.items[0] as { id: string }).id
    const rempli = async (avecPacks: boolean) => {
      const base = nouvelleBase()
      if (avecPacks) await installEmbeddedPacks([c1], base, new Date(), 'fr', true)
      await base.attempts.add({ itemId, exercise: 'taper', correct: true, verdict: 'juste', at: new Date(2026, 11, 9, 10) })
      return collectEvents(base)
    }
    const sans = await rempli(false)
    const avec = await rempli(true)
    expect(avec).toHaveLength(1)
    expect(sans).toEqual(avec)
  })
})
