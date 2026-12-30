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

describe('readPacks par langue', () => {
  it('ne lit que la langue apprise, les fêtes et les importations, ou les langues demandées', async () => {
    const { packLangOfId, langOfItemId } = await import('../src/db/packs-cache')
    expect(packLangOfId('core.b1.famille')).toBe('ro')
    expect(packLangOfId('en.core.a2.voyage')).toBe('en')
    expect(packLangOfId('fete.martisor')).toBeUndefined()
    expect(langOfItemId('voc.loisirs.hobby')).toBe('ro')
    expect(langOfItemId('voc.en.argent.money')).toBe('en')
    const base = new BarzaDB(`pl-${Math.random()}`)
    for (const id of ['core.a1.animale', 'en.core.a2.voyage', 'de.core.a1.haus', 'fete.martisor']) await base.packs.put(installed(id, '1'))
    expect((await readPacks(base, ['ro'])).map((p) => p.id).sort()).toEqual(['core.a1.animale', 'fete.martisor'])
    expect((await readPacks(base, ['en'])).map((p) => p.id).sort()).toEqual(['en.core.a2.voyage', 'fete.martisor'])
    expect((await readPacks(base, ['ro', 'de'])).map((p) => p.id).sort()).toEqual(['core.a1.animale', 'de.core.a1.haus', 'fete.martisor'])
    expect((await readPacks(base, 'toutes')).length).toBe(4)
    await base.packs.put(installed('en.core.a2.autre', '1'))
    expect((await readPacks(base, ['en'])).length).toBe(3)
  })
})
