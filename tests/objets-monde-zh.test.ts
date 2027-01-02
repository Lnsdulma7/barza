// Monde chinois : coffres, huile de piment, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'zh')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['hutoumao', 'bob', 'bonnetnuages', 'lanterne', 'eventailpliant', 'parapluie']
const BOSS = ['nian', 'huli', 'pixiu', 'qilin', 'baisu', 'fenghuang', 'wukong', 'longwang', 'yutu', 'taotie', 'jingwei', 'zhulong', 'dapeng', 'tiangou', 'xiezhi', 'baize']

describe('monde chinois : objets', () => {
  it('la boutique propose les six accessoires chinois, dessinés, sans reprendre `bonnet` ni `eventail` des autres mondes', async () => {
    const { CATALOGUE } = await import('../src/engine/boutique')
    const { CALQUES, ZONES } = await import('../src/ui/accessoires-origami')
    const ids = CATALOGUE.filter((o) => o.slot === 'accessoire').map((o) => o.value)
    for (const a of ACC) {
      expect(ids, a).toContain(a)
      expect((CALQUES as Record<string, string>)[a], a).toContain('<svg')
      expect((ZONES as Record<string, string>)[a], a).toBeTruthy()
      expect(existsSync(`src/assets/icones/${a}.svg`), a).toBe(true)
    }
    expect(ids).not.toContain('bonnet')
    expect(ids).not.toContain('eventail')
    for (const a of ['hutoumao', 'bob', 'bonnetnuages']) expect((ZONES as Record<string, string>)[a], a).toBe('coiffe')
    expect((ZONES as Record<string, string>).lanterne).toBe('tete')
  })
  it('les coffres et l’huile de piment ont leurs dessins', () => {
    for (const f of ['zh-coffre', 'zh-coffre-ouvert', 'lajiaoyou']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/zh-${p}${k}.svg`)).toBe(true)
  })
  it('l’huile de piment remplace le piment, avec son nom et son effet, et le duel utilise les huit boss d’Apprendre chinois', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    const { chestImages } = await import('../src/ui/origami/chest')
    const { OBJETS } = await import('../src/engine/objets')
    expect(objetIcon('coffre')).toBe(objetIcon('zh-coffre'))
    expect(chestImages('boss').corps).toContain('zh-boss-corps')
    expect(chestImages('fete').couvercle).toContain('zh-fete-couvercle')
    expect(chestImages('jour').corps).toContain('zh-corps')
    expect(objetIcon('ardei')).toBe(objetIcon('lajiaoyou'))
    expect(OBJETS.ardei.nom).toBe('Huile de piment')
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['yutu', 'taotie', 'jingwei', 'zhulong', 'dapeng', 'tiangou', 'xiezhi', 'baize'])
  })
  it('chaque boss chinois a un cadrage de médaille et une effigie dessinée', async () => {
    const m = await import('../src/ui/trophees/medaille')
    expect(Object.keys(m.CADRAGE_ZH).sort()).toEqual([...BOSS].sort())
    for (const id of BOSS) {
      expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
      // Aucun autre monde ne porte le même identifiant : le cadrage chinois ne serait pas lu.
      for (const autre of [m.CADRAGE_EN, m.CADRAGE_ES, m.CADRAGE_DE, m.CADRAGE_IT, m.CADRAGE_RU, m.CADRAGE_PL, m.CADRAGE_UK, m.CADRAGE_SW, m.CADRAGE_EL]) expect(autre[id], id).toBeUndefined()
    }
  })
  it('les noms et textes d’interface existent en français et en anglais', async () => {
    const { t } = await import('../src/i18n')
    for (const k of ACC) for (const lang of ['fr', 'en'] as const) expect(t(`accessoires.${k}.nom` as never, undefined, lang), `${k} ${lang}`).toBeTruthy()
    expect(t('pimenter.nomLajiaoyou' as never, undefined, 'fr')).toBe('huile de piment')
    expect(t('xpFin.lajiaoyou' as never, undefined, 'fr')).toContain('huile de piment')
    expect(t('calendrierFetes.sousZh' as never, undefined, 'fr')).toContain('Chine')
  })
})
