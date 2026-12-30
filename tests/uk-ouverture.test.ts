// Ouverture du cours d'ukrainien : A1 à B2 en ligne, C1 et C2 retenus jusqu'à l'accord de Léo.
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { LEARN_LANGS } from '../src/engine/langs'
import { indexGrammar } from '../src/engine/grammar'
import { cardsToCreate, estRetenu, packsOfLang, withGlosses } from '../src/engine/packs'
import { langueDuMarche } from '../src/engine/nombres'
import { estEcarte } from '../src/engine/vendange-ecartes'

const packs = readdirSync('content/packs')
  .filter((f) => f.startsWith('uk.') || f.startsWith('ru.core.c1'))
  .map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)
const uk = packs.filter((p) => p.lang === 'uk')

describe("ouverture de l'ukrainien", () => {
  it("l'ukrainien fait partie des langues à apprendre", () => {
    expect(LEARN_LANGS.map((l) => l.code)).toContain('uk')
  })
  it('les packs C1 et C2 ukrainiens ne donnent ni carte ni affichage', () => {
    const avances = uk.filter((p) => ['C1', 'C2'].includes(p.pack.level))
    expect(avances.length).toBeGreaterThan(0)
    for (const p of avances) {
      expect(estRetenu(p), p.pack.id).toBe(true)
      expect(cardsToCreate(p, new Set(), new Date()), p.pack.id).toEqual([])
    }
    expect(new Set(packsOfLang(packs, 'uk').map((p) => p.pack.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
  })
  it('les niveaux A1 à B2 donnent des cartes, et les autres langues ne changent pas', () => {
    const a1 = uk.find((p) => p.pack.level === 'A1' && p.items.some((i) => i.type === 'vocab'))!
    expect(cardsToCreate(a1, new Set(), new Date()).length).toBeGreaterThan(0)
    expect(packs.filter((p) => p.lang === 'ru').some(estRetenu)).toBe(false)
  })
  it('55 leçons de grammaire, du niveau le plus bas au plus haut', () => {
    const lecons = indexGrammar(packsOfLang(uk, 'uk')).lessons
    expect(lecons).toHaveLength(55)
    const niveaux = lecons.map((l) => l.level)
    expect(niveaux).toEqual([...niveaux].sort())
  })
  it("tout le contenu ukrainien est traduit en anglais, espagnol, allemand, italien, russe et polonais", () => {
    const manque: string[] = []
    const visiter = (n: unknown, ou: string) => {
      if (!n || typeof n !== 'object') return
      const o = n as Record<string, unknown>
      if (typeof o.fr === 'string' && o.fr) for (const l of ['en', 'es', 'de', 'it', 'ru', 'pl']) if (!o[l]) manque.push(`${ou}.${l}`)
      for (const [c, v] of Object.entries(o)) visiter(v, `${ou}.${c}`)
    }
    for (const p of uk) visiter(p.items, p.pack.id)
    expect(manque).toEqual([])
  })
  it("un pack s'affiche dans la langue de l'interface", () => {
    const p = uk.find((x) => x.pack.id === 'uk.core.a1.corps')!
    const premier = (x: Pack) => (x.items.find((i) => i.type === 'vocab') as { fr: string }).fr
    expect(premier(withGlosses(p, 'es'))).not.toBe(premier(p))
    expect(premier(withGlosses(p, 'es'))).not.toBe(premier(withGlosses(p, 'en')))
  })
  it('le Marché compte en ukrainien, avec la hryvnia accordée', () => {
    const m = langueDuMarche('uk')!
    expect(m.nombre(1)).toBe('один')
    expect(m.nombre(21)).toBe('двадцять один')
    expect(m.nombre(100)).toBe('сто')
    expect([1, 2, 5, 21, 22, 25].map((n) => m.monnaie(n))).toEqual(['гривня', 'гривні', 'гривень', 'гривня', 'гривні', 'гривень'])
    expect([1, 2, 12, 21, 22, 100].map((n) => m.prix(n))).toEqual(['одна гривня', 'дві гривні', 'дванадцять гривень', 'двадцять одна гривня', 'двадцять дві гривні', 'сто гривень'])
  })
  it('la Vendange écarte les noms sans genre net', () => {
    expect(estEcarte('окуляри', 'uk')).toBe(true)
    expect(estEcarte('книга', 'uk')).toBe(false)
  })
})
