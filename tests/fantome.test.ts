import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { bestSession, loadGhost, loadRecords, mineSince } from '../src/db/fantome-data'
import { aheadUntil, duel, ghostAt, strip, trajectory } from '../src/engine/fantome'

const at = (m: number) => new Date(2026, 11, 11, 9, m)
let n = 0

describe('fantôme : logique', () => {
  it('trajectoire : premier essai seulement, cumul des bonnes réponses', () => {
    const t = trajectory([
      { itemId: 'a', exercise: 'qcm', correct: true, at: at(0) },
      { itemId: 'b', exercise: 'qcm', correct: false, at: at(1) },
      { itemId: 'b', exercise: 'qcm', correct: true, at: at(2) }, // deuxième essai
      { itemId: 'c', exercise: 'qcm', correct: true, at: at(3) },
    ])
    expect(t).toEqual([1, 1, 2])
  })

  it('le fantôme s’arrête à la fin de son record', () => {
    expect(ghostAt([1, 2, 2], 0)).toBe(0)
    expect(ghostAt([1, 2, 2], 2)).toBe(2)
    expect(ghostAt([1, 2, 2], 9)).toBe(2)
    expect(duel(3, 2)).toBe(1)
    expect(duel(2, 2)).toBe(0)
    expect(duel(1, 2)).toBe(-1)
  })

  it('bandeau et « devant jusqu’à la question »', () => {
    const mine = [1, 2, 2, 3]
    const theirs = [1, 1, 3, 4]
    expect(strip(mine, theirs)).toEqual([true, true, false, false])
    expect(aheadUntil(mine, theirs)).toBe(2)
    expect(aheadUntil([1, 2], [0, 1])).toBe(2)
  })
})

describe('fantôme : base locale', () => {
  it('rejoue la meilleure séance du type, jamais la séance en cours ni les révisions', async () => {
    const base = new BarzaDB(`fantome-test-${n++}`)
    const s1 = at(0).getTime()
    const s2 = at(30).getTime()
    for (let i = 0; i < 8; i++) await base.attempts.add({ itemId: `w${i}`, exercise: 'qcm', correct: i !== 3, at: new Date(s1 + i * 1000) })
    await base.xpLog.bulkAdd([
      { at: new Date(s1 + 10_000), amount: 8, reason: 'lei:session', key: `session:${s1}`, kind: 'quiz', score: 82, n: 8, grade: 'A' },
      { at: new Date(s2 + 10_000), amount: 3, reason: 'lei:session', key: `session:${s2}`, kind: 'quiz', score: 60, n: 8, grade: 'C' },
      { at: new Date(s2 + 10_000), amount: 3, reason: 'lei:session', key: `session:${s2 + 1}`, kind: 'quiz', score: 99, n: 5, grade: 'S' },
    ])
    const log = await base.xpLog.toArray()
    expect(bestSession(log, 'quiz')!.score).toBe(82)
    expect(bestSession(log, 'quiz', s1)).toBeUndefined()
    const g = await loadGhost('quiz', s2, base)
    expect(g!.score).toBe(82)
    expect(g!.theirs).toEqual([1, 2, 3, 3, 4, 5, 6, 7])
    expect(await loadGhost('revision', s2, base)).toBeUndefined()
    expect(await mineSince(new Date(s1), new Date(s1 + 2500), base)).toEqual([1, 2, 3])
    expect((await loadRecords(base)).map((r) => [r.kind, r.score])).toEqual([['quiz', 82]])
  })
})
