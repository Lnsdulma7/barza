// Monde ukrainien : coffres, bocal d’ail, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'uk')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['vinok', 'bryl', 'kapelyukh', 'jumelles', 'gerdan', 'knyha']
const BOSS = ['lysagora', 'mavka', 'vovkulak', 'chuhaister', 'molfar', 'vodianyk', 'rusalka', 'zmiy', 'rukavychka', 'lisovyk', 'kotyhoroshko', 'mykyta', 'kotsky', 'ivasyk', 'shchedryk', 'sova']

describe('monde ukrainien : objets', () => {
  it('la boutique propose les six accessoires ukrainiens, dessinés', async () => {
    const { CATALOGUE } = await import('../src/engine/boutique')
    const { CALQUES, ZONES } = await import('../src/ui/accessoires-origami')
    const ids = CATALOGUE.filter((o) => o.slot === 'accessoire').map((o) => o.value)
    for (const a of ACC) {
      expect(ids, a).toContain(a)
      expect((CALQUES as Record<string, string>)[a], a).toContain('<svg')
      expect((ZONES as Record<string, string>)[a], a).toBeTruthy()
      expect(existsSync(`src/assets/icones/${a}.svg`), a).toBe(true)
    }
  })
  it('les coffres et le bocal d’ail ont leurs dessins', () => {
    for (const f of ['uk-coffre', 'uk-coffre-ouvert', 'ail']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/uk-${p}${k}.svg`)).toBe(true)
  })
  it('le bocal d’ail remplace le piment et le duel utilise les huit boss d’Apprendre ukrainiens', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    const { chestImages } = await import('../src/ui/origami/chest')
    expect(objetIcon('coffre')).toBe(objetIcon('uk-coffre'))
    expect(chestImages('boss').corps).toContain('uk-boss-corps')
    expect(objetIcon('ardei')).toBe(objetIcon('ail'))
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['rukavychka', 'lisovyk', 'kotyhoroshko', 'mykyta', 'kotsky', 'ivasyk', 'shchedryk', 'sova'])
  })
  it('chaque boss ukrainien a un cadrage de médaille et une effigie dessinée', async () => {
    const { CADRAGE_UK } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_UK).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
  })
})
