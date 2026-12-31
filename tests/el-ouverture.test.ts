// Ouverture du cours de grec : A1 à B2 en ligne, C1 et C2 retenus jusqu'à l'accord de Léo.
import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { LEARN_LANGS, setTargetLang } from '../src/engine/langs'
import { indexGrammar } from '../src/engine/grammar'
import { nounsOf } from '../src/engine/minijeu'
import { cardsToCreate, estRetenu, packsOfLang, withGlosses } from '../src/engine/packs'
import { langueDuMarche } from '../src/engine/nombres'

const packs = readdirSync('content/packs')
  .filter((f) => f.startsWith('el.'))
  .map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)

describe('ouverture du grec', () => {
  afterEach(() => setTargetLang('ro'))
  it('le grec fait partie des langues à apprendre', () => {
    expect(LEARN_LANGS.map((l) => l.code)).toContain('el')
  })
  it('A1 à B2 sont en ligne et donnent des cartes, C1 et C2 sont retenus', () => {
    for (const niveau of ['A1', 'A2', 'B1', 'B2']) {
      const pack = packs.find((p) => p.pack.level === niveau && p.items.some((i) => i.type === 'vocab'))!
      expect(estRetenu(pack), pack.pack.id).toBe(false)
      expect(cardsToCreate(pack, new Set(), new Date()).length, pack.pack.id).toBeGreaterThan(0)
    }
    for (const niveau of ['C1', 'C2']) {
      expect(packs.filter((p) => p.pack.level === niveau).every(estRetenu), niveau).toBe(true)
    }
  })
  it('55 leçons de grammaire, du niveau le plus bas au plus haut', () => {
    const lecons = indexGrammar(packsOfLang(packs, 'el')).lessons
    expect(lecons).toHaveLength(55)
    const niveaux = lecons.map((l) => l.level)
    expect(niveaux).toEqual([...niveaux].sort())
  })
  it('tout le contenu grec est traduit en anglais, espagnol, allemand, italien, russe et polonais', () => {
    const manque: string[] = []
    const visiter = (n: unknown, ou: string) => {
      if (!n || typeof n !== 'object') return
      const o = n as Record<string, unknown>
      if (typeof o.fr === 'string' && o.fr) for (const l of ['en', 'es', 'de', 'it', 'ru', 'pl']) if (!o[l]) manque.push(`${ou}.${l}`)
      for (const [c, v] of Object.entries(o)) visiter(v, `${ou}.${c}`)
    }
    for (const p of packs) visiter(p.items, p.pack.id)
    expect(manque).toEqual([])
  })
  it('le Marché compte en grec, en euros', () => {
    const m = langueDuMarche('el')!
    expect([1, 2, 3, 4, 13, 21, 24, 100].map((n) => m.nombre(n))).toEqual(['ένα', 'δύο', 'τρία', 'τέσσερα', 'δεκατρία', 'είκοσι ένα', 'είκοσι τέσσερα', 'εκατό'])
    expect(m.prix(5)).toBe('πέντε ευρώ')
  })
  it('la Vendange déduit le genre de l’article et ne montre que le nom', () => {
    setTargetLang('el')
    const noms = nounsOf(packs.flatMap((p) => p.items) as never)
    expect(noms.length).toBeGreaterThan(500)
    expect(noms.every((n) => !n.text.includes(' ') && ['f', 'm', 'n'].includes(n.gender))).toBe(true)
    const spiti = noms.find((n) => n.id === 'voc.el.maison.spiti')
    expect(spiti?.text).toBe('σπίτι')
    expect(spiti?.gender).toBe('n')
  })
})
