// Monde grec : coffres, pot de tyrokafteri, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'el')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['olivier', 'casquegrimpe', 'kasketo', 'lyra', 'tagari', 'glitsa']
const BOSS = ['kallikantzaros', 'drakos', 'neraida', 'vrykolakas', 'stoicheio', 'lamia', 'gorgona', 'charos', 'karagiozis', 'chelona', 'martis', 'koukouvagia', 'tzitzikas', 'kavouras', 'meltemi', 'moira']

describe('monde grec : objets', () => {
  it('la boutique propose les six accessoires grecs, dessinés', async () => {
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
  it('les coffres et le pot de tyrokafteri ont leurs dessins', () => {
    for (const f of ['el-coffre', 'el-coffre-ouvert', 'tyrokafteri']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/el-${p}${k}.svg`)).toBe(true)
  })
  it('le pot de tyrokafteri remplace le piment et le duel utilise les huit boss d’Apprendre grecs', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    const { chestImages } = await import('../src/ui/origami/chest')
    expect(objetIcon('coffre')).toBe(objetIcon('el-coffre'))
    expect(chestImages('boss').corps).toContain('el-boss-corps')
    expect(objetIcon('ardei')).toBe(objetIcon('tyrokafteri'))
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['karagiozis', 'chelona', 'martis', 'koukouvagia', 'tzitzikas', 'kavouras', 'meltemi', 'moira'])
  })
  it('chaque boss grec a un cadrage de médaille et une effigie dessinée', async () => {
    const { CADRAGE_EL } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_EL).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
  })
})
