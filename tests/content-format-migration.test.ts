// Format 2 : un téléphone qui a déjà des packs au format 1 les voit remplacés sans toucher aux cartes,
// et un pack ancien arrivant par une sauvegarde est converti. Voir src/engine/content-convert.ts.
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BarzaDB } from '../src/db/db'
import { importAll, exportAll } from '../src/db/backup-io'
import { syncEmbeddedPacks } from '../src/db/reviews'
import { syncFetePacks } from '../src/db/fetes-data'
import type { Pack } from '../src/engine/content-types'
import { allTexts, tx } from '../src/engine/langs'
import { checkLanguages } from '../scripts/content-check'

let n = 0
const V1 = JSON.parse(readFileSync('tests/fixtures/content-v1/core.b1.famille-quotidien.json', 'utf8'))
const V2 = JSON.parse(readFileSync('content/packs/core.b1.famille-quotidien.json', 'utf8')) as Pack

describe('packs déjà installés au format 1', () => {
  it('sont remplacés par le format 2 à même version, sans toucher aux cartes', async () => {
    const base = new BarzaDB(`fmt-${n++}`)
    await base.packs.put({ id: V1.pack.id, version: V2.pack.version, source: 'embarqué', installedAt: new Date(2026, 11, 1), data: V1 })
    await syncEmbeddedPacks([V2], base, new Date(2026, 11, 2))
    const cards = await base.cards.toArray()
    expect(cards.length).toBeGreaterThan(100)
    const before = JSON.stringify(cards)
    expect((await base.packs.get(V1.pack.id))?.data.formatVersion).toBe(2)
    await syncEmbeddedPacks([V2], base, new Date(2026, 11, 3))
    expect(JSON.stringify(await base.cards.toArray())).toBe(before)
  })

  it('un pack de fête au format 1 est remplacé aussi', async () => {
    const base = new BarzaDB(`fmt-${n++}`)
    const f1 = JSON.parse(readFileSync('tests/fixtures/content-v1/fete.martisor.json', 'utf8'))
    await base.packs.put({ id: f1.pack.id, version: f1.pack.version, source: 'embarqué', installedAt: new Date(2026, 11, 1), data: f1 })
    await syncFetePacks(base)
    expect((await base.packs.get(f1.pack.id))?.data.formatVersion).toBe(2)
  })

  it('un pack importé au format 1 par une sauvegarde est converti à l’entrée', async () => {
    const src = new BarzaDB(`fmt-${n++}`)
    await src.packs.put({ id: V1.pack.id, version: '9.0.0', source: 'importé', installedAt: new Date(2026, 11, 1), data: V1 })
    const file = await exportAll('0.68.0', 'manual', src)
    const dst = new BarzaDB(`fmt-${n++}`)
    await importAll(JSON.stringify(file), dst)
    const p = (await dst.packs.get(V1.pack.id))!.data
    expect(p.formatVersion).toBe(2)
    expect(tx(p.pack.title)).toBe(V1.pack.title)
  })
})

describe('contrôles par langue', () => {
  const lesson = () => JSON.parse(readFileSync('content/packs/core.b1.grammaire-1.json', 'utf8')) as Pack
  it('signale une traduction manquante sur n’importe quel champ localisé, y compris imbriqué', () => {
    const p = lesson()
    p.sources = ['fr', 'en']
    expect(checkLanguages(p).filter((m) => m.includes('scene.note')).length).toBeGreaterThan(0)
    expect(checkLanguages(p).some((m) => m.includes('steps[0].check.q') || m.includes('steps[0].body'))).toBe(true)
  })
  it('ne signale rien quand les traductions existent', () => {
    expect(checkLanguages(lesson())).toEqual([])
  })
})

describe('tx : secours de langue', () => {
  it('langue demandée, puis anglais, puis français, puis la première trouvée', () => {
    expect(tx({ fr: 'a', en: 'b', es: 'c' }, 'es')).toBe('c')
    expect(tx({ fr: 'a', en: 'b' }, 'es')).toBe('b')
    expect(tx({ fr: 'a', de: 'd' }, 'es')).toBe('a')
    expect(tx({ de: 'd' }, 'es')).toBe('d')
    expect(tx('simple', 'es')).toBe('simple')
    expect(tx(undefined)).toBe('')
    expect(allTexts({ fr: 'a', en: 'b' })).toEqual(['a', 'b'])
  })
})
