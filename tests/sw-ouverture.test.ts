// Ouverture du cours de swahili : A1 à B2 en ligne, C1 et C2 retenus jusqu'à l'accord de Léo.
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { LEARN_LANGS } from '../src/engine/langs'
import { cardsToCreate, estRetenu, packsOfLang, withGlosses } from '../src/engine/packs'
import { langueDuMarche } from '../src/engine/nombres'

const packs = readdirSync('content/packs')
  .filter((f) => f.startsWith('sw.') || f.startsWith('ru.core.c1'))
  .map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)
const sw = packs.filter((p) => p.lang === 'sw')

describe('ouverture du swahili', () => {
  it('le swahili fait partie des langues à apprendre', () => {
    expect(LEARN_LANGS.map((l) => l.code)).toContain('sw')
  })
  it('A1 à B2 donnent des cartes, C1 et C2 restent retenus', () => {
    for (const niveau of ['A1', 'A2', 'B1', 'B2']) {
      const pack = sw.find((p) => p.pack.level === niveau && p.items.some((i) => i.type === 'vocab'))!
      expect(estRetenu(pack), pack.pack.id).toBe(false)
      expect(cardsToCreate(pack, new Set(), new Date()).length, pack.pack.id).toBeGreaterThan(0)
    }
    for (const niveau of ['C1', 'C2']) {
      const pack = sw.find((p) => p.pack.level === niveau && p.items.some((i) => i.type === 'vocab'))!
      expect(estRetenu(pack), pack.pack.id).toBe(true)
    }
    expect(new Set(packsOfLang(packs, 'sw').map((p) => p.pack.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
  })
  it('les autres langues ne changent pas', () => {
    expect(packs.filter((p) => p.lang === 'ru').some(estRetenu)).toBe(false)
  })
  it('tout le contenu swahili est traduit en anglais, espagnol, allemand, italien, russe et polonais', () => {
    const manque: string[] = []
    const visiter = (n: unknown, ou: string) => {
      if (!n || typeof n !== 'object') return
      const o = n as Record<string, unknown>
      if (typeof o.fr === 'string' && o.fr) for (const l of ['en', 'es', 'de', 'it', 'ru', 'pl']) if (!o[l]) manque.push(`${ou}.${l}`)
      for (const [c, v] of Object.entries(o)) visiter(v, `${ou}.${c}`)
    }
    for (const p of sw) visiter(p.items, p.pack.id)
    expect(manque).toEqual([])
  })
  it("un pack s'affiche dans la langue de l'interface", () => {
    const p = sw.find((x) => x.pack.id === 'sw.core.a1.corps')!
    const premier = (x: Pack) => (x.items.find((i) => i.type === 'vocab') as { fr: string }).fr
    expect(premier(withGlosses(p, 'es'))).not.toBe(premier(p))
    expect(premier(withGlosses(p, 'es'))).not.toBe(premier(withGlosses(p, 'en')))
  })
  it('le Marché compte en swahili', () => {
    expect(langueDuMarche('sw')).toBeTruthy()
  })
})
