// Ouverture du cours de coréen : A1 à C2 en ligne (C1 et C2 ouverts à la demande de Léo, 2027-01-02) ; traductions en, es, de, it, ru et pl complètes.
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { LEARN_LANGS } from '../src/engine/langs'
import { cardsToCreate, estRetenu, packsOfLang, withGlosses } from '../src/engine/packs'

const packs = readdirSync('content/packs')
  .filter((f) => f.startsWith('ko.'))
  .map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)

describe('ouverture du coréen', () => {
  it('le coréen fait partie des langues à apprendre', () => {
    expect(LEARN_LANGS.map((l) => l.code)).toContain('ko')
  })
  it('les six niveaux, de A1 à C2, donnent des cartes', () => {
    for (const niveau of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
      const pack = packs.find((p) => p.pack.level === niveau && p.items.some((i) => i.type === 'vocab'))!
      expect(estRetenu(pack), pack.pack.id).toBe(false)
      expect(cardsToCreate(pack, new Set(), new Date()).length, pack.pack.id).toBeGreaterThan(0)
    }
    expect(new Set(packsOfLang(packs, 'ko').map((p) => p.pack.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']))
  })
  it('tout le contenu coréen est traduit en anglais, espagnol, allemand, italien, russe et polonais', () => {
    const manque: string[] = []
    const visiter = (n: unknown, ou: string) => {
      if (!n || typeof n !== 'object') return
      const o = n as Record<string, unknown>
      if (typeof o.fr === 'string' && o.fr) for (const l of ['en', 'es', 'de', 'it', 'ru', 'pl']) if (!o[l]) manque.push(`${ou}.${l}`)
      for (const [c, v] of Object.entries(o)) visiter(v, `${ou}.${c}`)
    }
    for (const p of packs) visiter(p.items, p.pack.id)
    expect(manque.slice(0, 5)).toEqual([])
  })
  it("un pack s'affiche dans la langue de l'interface", () => {
    const p = packs.find((x) => x.pack.id === 'ko.core.a1.adjectifs')!
    const premier = (x: Pack) => (x.items.find((i) => i.type === 'vocab') as { fr: string }).fr
    for (const l of ['en', 'es', 'de', 'it', 'ru', 'pl'] as const) expect(premier(withGlosses(p, l)), l).not.toBe(premier(p))
    expect(premier(withGlosses(p, 'es'))).not.toBe(premier(withGlosses(p, 'en')))
  })
})
