// Ouverture du cours de polonais : A1 à B2 en ligne, C1 et C2 retenus jusqu'à l'accord de Léo.
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { LEARN_LANGS } from '../src/engine/langs'
import { indexGrammar } from '../src/engine/grammar'
import { cardsToCreate, estRetenu, packsOfLang, withGlosses } from '../src/engine/packs'

const packs = readdirSync('content/packs')
  .filter((f) => f.startsWith('pl.') || f.startsWith('ru.core.c1'))
  .map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)
const pl = packs.filter((p) => p.lang === 'pl')

describe('ouverture du polonais', () => {
  it('le polonais fait partie des langues à apprendre', () => {
    expect(LEARN_LANGS.map((l) => l.code)).toContain('pl')
  })
  it('les packs C1 et C2 polonais ne donnent ni carte ni affichage', () => {
    const avances = pl.filter((p) => ['C1', 'C2'].includes(p.pack.level))
    expect(avances.length).toBeGreaterThan(0)
    for (const p of avances) {
      expect(estRetenu(p), p.pack.id).toBe(true)
      expect(cardsToCreate(p, new Set(), new Date()), p.pack.id).toEqual([])
    }
    expect(new Set(packsOfLang(packs, 'pl').map((p) => p.pack.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
  })
  it('les niveaux A1 à B2 donnent des cartes, et les autres langues ne changent pas', () => {
    const a1 = pl.find((p) => p.pack.level === 'A1' && p.items.some((i) => i.type === 'vocab'))!
    expect(cardsToCreate(a1, new Set(), new Date()).length).toBeGreaterThan(0)
    expect(packs.filter((p) => p.lang === 'ru').some(estRetenu)).toBe(false)
  })
  it('les leçons commencent par l’alphabet et suivent les niveaux, sans en oublier', () => {
    const lecons = indexGrammar(packsOfLang(pl, 'pl')).lessons
    expect(lecons).toHaveLength(55)
    expect(lecons.slice(0, 2).map((l) => l.id)).toEqual(['gram.pl.alfabet-czytac', 'gram.pl.byc-present'])
    const niveaux = lecons.map((l) => l.level)
    expect(niveaux).toEqual([...niveaux].sort())
  })
  it('tout le contenu polonais est traduit en anglais, espagnol, allemand, italien et russe', () => {
    const manque: string[] = []
    const visiter = (n: unknown, ou: string) => {
      if (!n || typeof n !== 'object') return
      const o = n as Record<string, unknown>
      if (typeof o.fr === 'string' && o.fr) for (const l of ['en', 'es', 'de', 'it', 'ru']) if (!o[l]) manque.push(`${ou}.${l}`)
      for (const [c, v] of Object.entries(o)) visiter(v, `${ou}.${c}`)
    }
    for (const p of pl) visiter(p.items, p.pack.id)
    expect(manque).toEqual([])
  })
  it("un pack s'affiche dans la langue de l'interface", () => {
    const verbes = pl.find((p) => p.pack.id === 'pl.core.a1.verbes')!
    const klasc = (p: Pack) => (p.items.find((i) => i.id === 'voc.pl.verbes.klasc') as { fr: string }).fr
    expect(klasc(verbes)).toBe('poser, mettre à plat')
    expect(klasc(withGlosses(verbes, 'es'))).not.toBe(klasc(verbes))
    expect(klasc(withGlosses(verbes, 'es'))).not.toBe(klasc(withGlosses(verbes, 'en')))
  })
})
