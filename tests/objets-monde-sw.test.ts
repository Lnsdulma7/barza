// Monde swahili : coffres, achari ya embe, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'sw')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['kilemba', 'kofialapwani', 'kofia', 'dau', 'ardoise', 'jumellesamina']
const BOSS = ['zimwi', 'sungura', 'jini', 'nguva', 'mbuyu', 'nunda', 'joka', 'mngwa', 'kenge', 'kibwengo', 'kima', 'kobe', 'fisi', 'kinyonga', 'kanga', 'kakakuona']

describe('monde swahili : objets', () => {
  it('la boutique propose les six accessoires swahilis, dessinés, et jumellesamina ne reprend pas les jumelles ukrainiennes', async () => {
    const { CATALOGUE } = await import('../src/engine/boutique')
    const { CALQUES, ZONES } = await import('../src/ui/accessoires-origami')
    const ids = CATALOGUE.filter((o) => o.slot === 'accessoire').map((o) => o.value)
    for (const a of ACC) {
      expect(ids, a).toContain(a)
      expect((CALQUES as Record<string, string>)[a], a).toContain('<svg')
      expect((ZONES as Record<string, string>)[a], a).toBeTruthy()
      expect(existsSync(`src/assets/icones/${a}.svg`), a).toBe(true)
    }
    expect(ids).not.toContain('jumelles')
    for (const a of ['kilemba', 'kofialapwani', 'kofia']) expect((ZONES as Record<string, string>)[a], a).toBe('coiffe')
  })
  it('les coffres et l’achari ya embe ont leurs dessins', () => {
    for (const f of ['sw-coffre', 'sw-coffre-ouvert', 'achari']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/sw-${p}${k}.svg`)).toBe(true)
  })
  it('l’achari ya embe remplace le piment, avec son nom et son effet, et le duel utilise les huit boss d’Apprendre swahilis', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    const { chestImages } = await import('../src/ui/origami/chest')
    const { OBJETS } = await import('../src/engine/objets')
    expect(objetIcon('coffre')).toBe(objetIcon('sw-coffre'))
    expect(chestImages('boss').corps).toContain('sw-boss-corps')
    expect(chestImages('fete').couvercle).toContain('sw-fete-couvercle')
    expect(objetIcon('ardei')).toBe(objetIcon('achari'))
    expect(OBJETS.ardei.nom).toBe('Achari ya embe')
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['kenge', 'kibwengo', 'kima', 'kobe', 'fisi', 'kinyonga', 'kanga', 'kakakuona'])
  })
  it('chaque boss swahili a un cadrage de médaille et une effigie dessinée', async () => {
    const { CADRAGE_SW, CADRAGE_EN, CADRAGE_ES, CADRAGE_DE, CADRAGE_IT, CADRAGE_RU, CADRAGE_PL, CADRAGE_UK } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_SW).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) {
      expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
      // Aucun autre monde ne porte le même identifiant : le cadrage swahili ne serait pas lu.
      for (const autre of [CADRAGE_EN, CADRAGE_ES, CADRAGE_DE, CADRAGE_IT, CADRAGE_RU, CADRAGE_PL, CADRAGE_UK]) expect(autre[id], id).toBeUndefined()
    }
  })
  it('les noms et textes d’interface existent en français', async () => {
    const { t } = await import('../src/i18n')
    for (const k of ['kilemba', 'kofialapwani', 'kofia', 'dau', 'ardoise', 'jumellesamina']) expect(t(`accessoires.${k}.nom` as never, undefined, 'fr')).toBeTruthy()
    expect(t('pimenter.nomAchari' as never, undefined, 'fr')).toBe('achari ya embe')
    expect(t('xpFin.achari' as never, undefined, 'fr')).toContain('achari')
  })
})
