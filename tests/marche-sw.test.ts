// Jeu du jour en swahili : le Marché compte en swahili (shilingi), pas de Vendange (les noms ont des classes, pas de genre).
import { afterEach, describe, expect, it } from 'vitest'
import { setTargetLang } from '../src/engine/langs'
import { aLaVendange, buildMarche, confusable, nombresTable } from '../src/engine/minijeu'
import { langueDuMarche } from '../src/engine/nombres'
import { vulpitaDit } from '../src/engine/vulpita-phrases'

describe('Jeu du jour swahili', () => {
  afterEach(() => setTargetLang('ro'))
  it('compte de 0 à 100 en toutes lettres', () => {
    const m = langueDuMarche('sw')!
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 19, 20, 21, 25, 30, 40, 50, 60, 70, 80, 90, 99, 100].map((n) => m.nombre(n))).toEqual([
      'sifuri', 'moja', 'mbili', 'tatu', 'nne', 'tano', 'sita', 'saba', 'nane', 'tisa', 'kumi', 'kumi na moja', 'kumi na tatu', 'kumi na tisa',
      'ishirini', 'ishirini na moja', 'ishirini na tano', 'thelathini', 'arobaini', 'hamsini', 'sitini', 'sabini', 'themanini', 'tisini', 'tisini na tisa', 'mia moja',
    ])
  })
  it('le prix met « shilingi » avant le nombre', () => {
    const m = langueDuMarche('sw')!
    expect(m.prix(1)).toBe('shilingi moja')
    expect(m.prix(25)).toBe('shilingi ishirini na tano')
  })
  it('pas de Vendange, mais un Marché en swahili', () => {
    setTargetLang('sw')
    expect(aLaVendange()).toBe(false)
    const clients = buildMarche(() => 0.5, 6)
    expect(clients).toHaveLength(6)
    for (const c of clients) expect(c.line).toMatch(/^Ni shilingi .+\. \S+ anatoa .+\.$/)
    expect(confusable(70)).toBe(60)
    expect(nombresTable()[0].rows[0].ro).toBe('moja')
  })
  it('Vulpita parle swahili, et garde le roumain pour les règles de genre', () => {
    setTargetLang('sw')
    expect(vulpitaDit('stand')).toBe('Hujambo! Nisaidie kwenye kibanda changu.')
    expect(vulpitaDit('bravo2')).toBe('Hongera!')
  })
})
