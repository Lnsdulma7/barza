// Monde allemand : coffres, pot de raifort, accessoires et trophées sont choisis à l'import d'après la langue apprise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'

const store = new Map<string, string>()
beforeEach(() => {
  vi.resetModules()
  store.clear()
  store.set('storklang.targetLang', 'de')
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

const ACC = ['grelots', 'chapeauplume', 'casquevelo', 'bretzel', 'coucou', 'oreiller']

describe('monde allemand : objets', () => {
  it('la boutique propose les six accessoires allemands, dessinés', async () => {
    const { CATALOGUE } = await import('../src/engine/boutique')
    const { CALQUES, ZONES } = await import('../src/ui/accessoires-origami')
    const ids = CATALOGUE.filter((o) => o.slot === 'accessoire').map((o) => o.value)
    for (const a of ACC) {
      expect(ids, a).toContain(a)
      expect((CALQUES as Record<string, string>)[a], a).toContain('<svg')
      expect((ZONES as Record<string, string>)[a], a).toBeTruthy()
      expect(existsSync(`src/assets/icones/${a}.svg`), a).toBe(true)
    }
    expect(ids).not.toContain('guitare')
  })
  it('les coffres et le pot de raifort ont leurs dessins', () => {
    for (const f of ['de-coffre', 'de-coffre-ouvert', 'raifort']) expect(existsSync(`src/assets/objets/${f}.svg`), f).toBe(true)
    for (const p of ['', 'boss-', 'fete-']) for (const k of ['corps', 'couvercle']) expect(existsSync(`src/assets/objets/coffre/de-${p}${k}.svg`)).toBe(true)
  })
  it('le raifort remplace le piment et le duel utilise les huit boss d’Apprendre allemands', async () => {
    const { objetIcon } = await import('../src/ui/coeurs/store')
    const { MINI_BOSSES } = await import('../src/engine/duel')
    expect(objetIcon('ardei')).toBe(objetIcon('raifort'))
    expect(MINI_BOSSES.map((b) => b.id)).toEqual(['igel', 'till', 'heinzel', 'loreley', 'mittag', 'krapp', 'klabauter', 'butt'])
  })
  it('chaque boss allemand a un cadrage de médaille, et les cinq effigies allégées existent', async () => {
    const { CADRAGE_DE } = await import('../src/ui/trophees/medaille')
    expect(Object.keys(CADRAGE_DE)).toHaveLength(16)
    for (const id of ['loreley', 'michel', 'klabauter', 'mittag', 'butt']) expect(existsSync(`src/assets/boss/${id}-effigie.svg`), id).toBe(true)
  })
})
