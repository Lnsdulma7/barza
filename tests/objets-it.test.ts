// Monde italien : coffres, huile pimentée, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'it')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['arlequin', 'couronneroses', 'plongee', 'glace', 'moka', 'tambourin']
const BOSS = ['arlecchino', 'laurino', 'befana', 'pasquino', 'pulcinella', 'jana', 'liotru', 'colapesce', 'badalisc', 'gatto', 'marabbecca', 'anguana', 'giufa', 'mbriana', 'salvadego', 'linchetto']

describe('monde italien : objets', () => {
  it('la boutique propose les six accessoires italiens, dessinés', async () => {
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
  it('les coffres et l’huile pimentée ont leurs dessins', () => {
    for (const f of ['it-coffre', 'it-coffre-ouvert', 'huile']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/it-${p}${k}.svg`)).toBe(true)
  })
  it('l’huile remplace le piment et le duel utilise les huit boss d’Apprendre italiens', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    expect(objetIcon('ardei')).toBe(objetIcon('huile'))
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['linchetto', 'salvadego', 'mbriana', 'gatto', 'giufa', 'marabbecca', 'anguana', 'badalisc'])
  })
  it('chaque boss italien a un cadrage de médaille et une effigie dessinée', async () => {
    const { CADRAGE_IT } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_IT).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
  })
})
