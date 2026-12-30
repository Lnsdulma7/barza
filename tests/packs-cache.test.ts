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
    expect(await readPacks(base)).toBe(first)
    await base.packs.put(installed('a', '2'))
    const second = await readPacks(base)
    expect(second[0].version).toBe('2')
    await base.packs.put(installed('b', '1'))
    expect((await readPacks(base)).length).toBe(2)
    await base.packs.delete('a')
    expect((await readPacks(base)).map((p) => p.id)).toEqual(['b'])
  })
})
