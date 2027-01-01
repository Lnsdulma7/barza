// Ouverture du cours de japonais : A1 à B2 en ligne, C1 et C2 retenus tant que Léo n'a pas donné son accord.
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { LEARN_LANGS } from '../src/engine/langs'
import { cardsToCreate, estRetenu, packsOfLang } from '../src/engine/packs'

const packs = readdirSync('content/packs')
  .filter((f) => f.startsWith('ja.'))
  .map((f) => JSON.parse(readFileSync(`content/packs/${f}`, 'utf8')) as Pack)

describe('ouverture du japonais', () => {
  it('le japonais fait partie des langues à apprendre', () => {
    expect(LEARN_LANGS.map((l) => l.code)).toContain('ja')
  })
  it('A1 à B2 sont en ligne et donnent des cartes', () => {
    for (const niveau of ['A1', 'A2', 'B1', 'B2']) {
      const pack = packs.find((p) => p.pack.level === niveau && p.items.some((i) => i.type === 'vocab'))!
      expect(estRetenu(pack), pack.pack.id).toBe(false)
      expect(cardsToCreate(pack, new Set(), new Date()).length, pack.pack.id).toBeGreaterThan(0)
    }
  })
  it('C1 et C2 sont écrits mais retenus', () => {
    const haut = packs.filter((p) => ['C1', 'C2'].includes(p.pack.level))
    expect(haut.length).toBeGreaterThan(0)
    expect(haut.every(estRetenu)).toBe(true)
    expect(new Set(packsOfLang(packs, 'ja').map((p) => p.pack.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
  })
  it('tout le contenu japonais est traduit en anglais, espagnol, allemand, italien, russe et polonais', () => {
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
})
