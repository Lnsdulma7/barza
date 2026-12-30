import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.grammaire-1.json'
import type { Pack } from '../src/engine/content-types'
import { BarzaDB } from '../src/db/db'
import { readPacks } from '../src/db/packs-cache'

const installed = (id: string, version: string) => ({ id, version, source: 'embarqué' as const, installedAt: new Date(), data: pack as unknown as Pack })

describe('readPacks', () => {
  it('garde les packs en mémoire et les relit après une écriture', async () => {
    const base = new BarzaDB(`pc-${Math.random()}`)
    await base.packs.put(installed('a', '1'))
    const first = await readPacks(base)
    expect((await readPacks(base))[0]).toBe(first[0])
    await base.packs.put(installed('a', '2'))
    const second = await readPacks(base)
    expect(second[0].version).toBe('2')
    await base.packs.put(installed('b', '1'))
    expect((await readPacks(base)).length).toBe(2)
    await base.packs.delete('a')
    expect((await readPacks(base)).map((p) => p.id)).toEqual(['b'])
  })
})

describe('readCards', () => {
  it('partage la lecture, rend une copie du tableau et se vide à chaque écriture', async () => {
    const { readCards } = await import('../src/db/packs-cache')
    const { newCard } = await import('../src/engine/srs')
    const base = new BarzaDB(`cc-${Math.random()}`)
    await base.cards.put(newCard('i1', 'rec', new Date()))
    const [a, b] = await Promise.all([readCards(base), readCards(base)])
    expect(a).not.toBe(b)
    expect(a[0]).toBe(b[0])
    await base.cards.put(newCard('i2', 'rec', new Date()))
    expect((await readCards(base)).length).toBe(2)
    await expect(base.transaction('rw', base.cards, async () => {
      await base.cards.put(newCard('i3', 'rec', new Date()))
      expect((await readCards(base)).length).toBe(3)
      throw new Error('annulé')
    })).rejects.toThrow()
    expect((await readCards(base)).length).toBe(2)
  })
})
