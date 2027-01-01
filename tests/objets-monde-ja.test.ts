// Monde japonais : coffres, yuzu koshō, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'ja')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['feuilletanuki', 'poulpe', 'bobterrain', 'clocheours', 'matcha', 'kamishibai']
const BOSS = ['tanuki', 'tengu', 'kitsune', 'kodama', 'kappa', 'nue', 'kijimuna', 'ryujin', 'nurikabe', 'chochin', 'kasa', 'bakeneko', 'rokurokubi', 'nopperabo', 'yamabiko', 'zashiki']

describe('monde japonais : objets', () => {
  it('la boutique propose les six accessoires japonais, dessinés, et pas ceux d’un autre monde', async () => {
    const { CATALOGUE } = await import('../src/engine/boutique')
    const { CALQUES, ZONES } = await import('../src/ui/accessoires-origami')
    const ids = CATALOGUE.filter((o) => o.slot === 'accessoire').map((o) => o.value)
    for (const a of ACC) {
      expect(ids, a).toContain(a)
      expect((CALQUES as Record<string, string>)[a], a).toContain('<svg')
      expect((ZONES as Record<string, string>)[a], a).toBeTruthy()
      expect(existsSync(`src/assets/icones/${a}.svg`), a).toBe(true)
    }
    expect(ids).not.toContain('kilemba')
    for (const a of ['feuilletanuki', 'poulpe', 'bobterrain']) expect((ZONES as Record<string, string>)[a], a).toBe('coiffe')
  })
  it('les coffres et le yuzu koshō ont leurs dessins', () => {
    for (const f of ['ja-coffre', 'ja-coffre-ouvert', 'yuzukosho']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/ja-${p}${k}.svg`)).toBe(true)
  })
  it('le yuzu koshō remplace le piment, avec son nom et son effet, et le duel utilise les huit boss d’Apprendre japonais', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    const { chestImages } = await import('../src/ui/origami/chest')
    const { OBJETS } = await import('../src/engine/objets')
    expect(objetIcon('coffre')).toBe(objetIcon('ja-coffre'))
    expect(chestImages('boss').corps).toContain('ja-boss-corps')
    expect(chestImages('fete').couvercle).toContain('ja-fete-couvercle')
    expect(objetIcon('ardei')).toBe(objetIcon('yuzukosho'))
    expect(OBJETS.ardei.nom).toBe('Pot de yuzu koshō')
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['nurikabe', 'chochin', 'kasa', 'bakeneko', 'rokurokubi', 'nopperabo', 'yamabiko', 'zashiki'])
  })
  it('chaque boss japonais a un cadrage de médaille et une effigie dessinée', async () => {
    const { CADRAGE_JA, CADRAGE_EN, CADRAGE_ES, CADRAGE_DE, CADRAGE_IT, CADRAGE_RU, CADRAGE_PL, CADRAGE_UK, CADRAGE_EL, CADRAGE_SW } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_JA).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) {
      expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
      // Aucun autre monde ne porte le même identifiant : le cadrage japonais ne serait pas lu.
      for (const autre of [CADRAGE_EN, CADRAGE_ES, CADRAGE_DE, CADRAGE_IT, CADRAGE_RU, CADRAGE_PL, CADRAGE_UK, CADRAGE_EL, CADRAGE_SW]) expect(autre[id], id).toBeUndefined()
    }
  })
  it('les noms et textes d’interface existent en français', async () => {
    const { t } = await import('../src/i18n')
    for (const k of ['feuilletanuki', 'poulpe', 'bobterrain', 'clocheours', 'matcha', 'kamishibai']) expect(t(`accessoires.${k}.nom` as never, undefined, 'fr')).toBeTruthy()
    expect(t('pimenter.nomYuzukosho' as never, undefined, 'fr')).toBe('pot de yuzu koshō')
    expect(t('xpFin.yuzukosho' as never, undefined, 'fr')).toContain('yuzu koshō')
  })
})
