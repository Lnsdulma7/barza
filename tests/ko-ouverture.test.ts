// Ouverture du cours de coréen : A1 à B2 en ligne, C1 et C2 retenus jusqu'à l'accord de Léo ; glose anglaise complète.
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
  it('A1 à B2 donnent des cartes, C1 et C2 sont retenus', () => {
    for (const niveau of ['A1', 'A2', 'B1', 'B2']) {
      const pack = packs.find((p) => p.pack.level === niveau && p.items.some((i) => i.type === 'vocab'))!
      expect(estRetenu(pack), pack.pack.id).toBe(false)
      expect(cardsToCreate(pack, new Set(), new Date()).length, pack.pack.id).toBeGreaterThan(0)
    }
    for (const niveau of ['C1', 'C2']) expect(packs.filter((p) => p.pack.level === niveau).every(estRetenu), niveau).toBe(true)
    expect(new Set(packsOfLang(packs, 'ko').map((p) => p.pack.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
  })
  it('tout le contenu coréen a sa glose anglaise', () => {
    const manque: string[] = []
    const visiter = (n: unknown, ou: string) => {
      if (!n || typeof n !== 'object') return
      const o = n as Record<string, unknown>
      if (typeof o.fr === 'string' && o.fr && !o.en) manque.push(ou)
      for (const [c, v] of Object.entries(o)) visiter(v, `${ou}.${c}`)
    }
    for (const p of packs) visiter(p.items, p.pack.id)
    expect(manque.slice(0, 5)).toEqual([])
  })
  it("un pack s'affiche en anglais", () => {
    const p = packs.find((x) => x.pack.id === 'ko.core.a1.adjectifs')!
    const premier = (x: Pack) => (x.items.find((i) => i.type === 'vocab') as { fr: string }).fr
    expect(premier(withGlosses(p, 'en'))).not.toBe(premier(p))
  })
})
