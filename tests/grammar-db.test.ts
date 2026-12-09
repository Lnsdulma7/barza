import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.grammaire-1.json'
import type { Pack } from '../src/engine/content-types'
import { BarzaDB } from '../src/db/db'
import { loadGrammarContext, recordLessonResult } from '../src/db/grammar-data'

const day = (d: number) => new Date(Date.UTC(2026, 11, 9 + d, 10))

async function fresh() {
  const base = new BarzaDB(`g-${Math.random()}`)
  await base.packs.put({ id: 'core.b1.grammaire-1', version: '1.0.0', source: 'embarqué', installedAt: day(0), data: pack as unknown as Pack })
  return base
}

describe('carte de rappel des leçons en base', () => {
  it('pas de carte sous 80 % ; carte créée à l’acquisition ; « à revoir » quand elle est due', async () => {
    const base = await fresh()
    const L = 'gram.cas.article-possessif'
    expect(await recordLessonResult(L, 0.5, day(0), base)).toBeUndefined()
    const sk = await recordLessonResult(L, 1, day(0), base)
    expect(sk?.id).toBe(`lecon:${L}`)
    expect(sk!.due.getTime()).toBeGreaterThan(day(0).getTime())
    // L'état « à revoir » demande aussi que la leçon soit acquise (tentatives).
    const ex = (pack as unknown as Pack).items.find((i) => i.id === L)!
    if (ex.type !== 'lesson') throw new Error()
    await base.attempts.bulkAdd(ex.exercises.map((id) => ({ itemId: id, exercise: 'gram:cloze', correct: true, at: day(0) })))
    const later = new Date(sk!.due.getTime() + 1000)
    const ctx = await loadGrammarContext(later, base)
    expect(ctx.progress.get(L)?.state).toBe('arevoir')
    expect(ctx.dueLessons.map((l) => l.id)).toEqual([L])
    // Un rappel réussi repousse l'échéance.
    const again = await recordLessonResult(L, 1, later, base)
    expect(again!.due.getTime()).toBeGreaterThan(later.getTime())
    expect(again!.reps).toBe(2)
  })
})
