// Monde coréen : coffres, gochujang, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'ko')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['gat', 'gyulmoja', 'hogeon', 'buchae', 'norigae', 'janggu']
const BOSS = ['dokkaebi', 'haetae', 'gumiho', 'jangseung', 'bulgasari', 'seolmundae', 'horangi', 'imugi', 'samjok', 'dalgyal', 'bulgae', 'cheonma', 'bonghwang', 'hyeonmu', 'eoduksini', 'seongju']

describe('monde coréen : objets', () => {
  it('la boutique propose les six accessoires coréens, dessinés, et pas ceux d’un autre monde', async () => {
    const { CATALOGUE } = await import('../src/engine/boutique')
    const { CALQUES, ZONES } = await import('../src/ui/accessoires-origami')
    const ids = CATALOGUE.filter((o) => o.slot === 'accessoire').map((o) => o.value)
    for (const a of ACC) {
      expect(ids, a).toContain(a)
      expect(CATALOGUE.find((o) => o.value === a)?.prix, a).toBe(350)
      expect((CALQUES as Record<string, string>)[a], a).toContain('<svg')
      expect((ZONES as Record<string, string>)[a], a).toBeTruthy()
      expect(existsSync(`src/assets/icones/${a}.svg`), a).toBe(true)
    }
    expect(ids).not.toContain('feuilletanuki')
    for (const a of ['gat', 'gyulmoja', 'hogeon']) expect((ZONES as Record<string, string>)[a], a).toBe('coiffe')
  })
  it('les coffres et le gochujang ont leurs dessins', () => {
    for (const f of ['ko-coffre', 'ko-coffre-ouvert', 'gochujang']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/ko-${p}${k}.svg`)).toBe(true)
  })
  it('le gochujang remplace le piment, avec son nom et son effet, et le duel utilise les huit boss d’Apprendre coréen', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    const { chestImages } = await import('../src/ui/origami/chest')
    const { OBJETS } = await import('../src/engine/objets')
    expect(objetIcon('coffre')).toBe(objetIcon('ko-coffre'))
    expect(chestImages('boss').corps).toContain('ko-boss-corps')
    expect(chestImages('fete').couvercle).toContain('ko-fete-couvercle')
    expect(objetIcon('ardei')).toBe(objetIcon('gochujang'))
    expect(OBJETS.ardei.nom).toBe('Pot de gochujang')
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['samjok', 'dalgyal', 'bulgae', 'cheonma', 'bonghwang', 'hyeonmu', 'eoduksini', 'seongju'])
  })
  it('chaque boss coréen a un cadrage de médaille et une effigie dessinée', async () => {
    const { CADRAGE_KO, CADRAGE_JA, CADRAGE_EN, CADRAGE_ES, CADRAGE_DE, CADRAGE_IT, CADRAGE_RU, CADRAGE_PL, CADRAGE_UK, CADRAGE_EL, CADRAGE_SW } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_KO).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) {
      expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
      // Aucun autre monde ne porte le même identifiant : le cadrage coréen ne serait pas lu.
      for (const autre of [CADRAGE_JA, CADRAGE_EN, CADRAGE_ES, CADRAGE_DE, CADRAGE_IT, CADRAGE_RU, CADRAGE_PL, CADRAGE_UK, CADRAGE_EL, CADRAGE_SW]) expect(autre[id], id).toBeUndefined()
    }
  })
  it('les noms et textes d’interface existent en français', async () => {
    const { t } = await import('../src/i18n')
    for (const k of ACC) expect(t(`accessoires.${k}.nom` as never, undefined, 'fr')).toBeTruthy()
    expect(t('pimenter.nomGochujang' as never, undefined, 'fr')).toBe('pot de gochujang')
    expect(t('xpFin.gochujang' as never, undefined, 'fr')).toContain('gochujang')
  })
})
