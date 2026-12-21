import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BarzaDB } from '../src/db/db'
import { winMinigame, buildRecovery, finishRecovery, loseHeart, readHearts, recordRecoveryAnswer } from '../src/db/hearts-data'
import { indexItems } from '../src/engine/packs'
import { REGEN_MS } from '../src/engine/hearts'

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`hearts-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}
const pack = JSON.parse(readFileSync('content/packs/core.b1.famille-quotidien.json', 'utf8'))
const items = indexItems([pack])
const T0 = new Date(2026, 11, 11, 9).getTime()

describe('cœurs en base', () => {
  it('Jeu du jour : un seul cœur gagné par jour, même après 8 victoires', async () => {
    const base = await fresh()
    const r = []
    for (let i = 0; i < 8; i++) r.push(await winMinigame(T0 + i * 1000, base))
    expect(r.filter((x) => x.gained)).toHaveLength(1)
    expect((await readHearts(T0 + 9000, base)).count).toBe(7)
    // le lendemain, un nouveau cœur est de nouveau possible
    expect((await winMinigame(T0 + 24 * 3600 * 1000, base)).gained).toBe(true)
  })

  it('5 cœurs au départ, -1 par erreur, recharge au bout de 4 h', async () => {
    const base = await fresh()
    expect((await readHearts(T0, base)).count).toBe(5)
    expect(await loseHeart(T0, base)).toBe(4)
    expect(await loseHeart(T0 + 1000, base)).toBe(3)
    expect((await readHearts(T0 + REGEN_MS, base)).count).toBe(4)
  })

  it('récupération : +2 si réussie, un essai par jour', async () => {
    const base = await fresh()
    for (let i = 0; i < 5; i++) await loseHeart(T0, base)
    expect((await readHearts(T0, base)).count).toBe(0)
    let s = await finishRecovery(false, T0 + 10, base)
    expect(s.count).toBe(0)
    // l'essai du jour est utilisé : une réussite tardive ne rend rien
    s = await finishRecovery(true, T0 + 20, base)
    expect(s.count).toBe(0)
    expect(s.recoveryTries).toBe(1)
    expect(s.recoveryDay).toBe('2026-12-11')
  })

  it('5 QCM tirés d’abord des erreurs les plus fréquentes', async () => {
    const base = await fresh()
    const ids = [...items.keys()].slice(0, 3)
    await base.errors.bulkPut([
      { id: `${ids[0]}|taper`, itemId: ids[0], kind: 'taper', count: 3, lastAt: new Date(T0) },
      { id: `${ids[1]}|qcm-rec`, itemId: ids[1], kind: 'qcm-rec', count: 1, lastAt: new Date(T0) },
      { id: 'gram.inconnu|gram:x', itemId: 'gram.inconnu', kind: 'gram:x', count: 9, lastAt: new Date(T0) },
    ])
    const qs = await buildRecovery(items, 42, base)
    expect(qs).toHaveLength(5)
    expect(qs.every((r) => r.q.choices && r.q.choices.length >= 3)).toBe(true)
    expect(qs.every((r) => r.q.kind === 'qcm-rec' || r.q.kind === 'qcm-prod')).toBe(true)
    const byItem = new Map(qs.map((r) => [r.q.itemId, r.misses]))
    expect(byItem.get(ids[0])).toBe(3)
    expect(byItem.get(ids[1])).toBe(1)
  })

  it('une réponse de récupération ne donne ni XP ni note : rien dans les tentatives, l’erreur va au journal', async () => {
    const base = await fresh()
    const [r] = await buildRecovery(items, 1, base)
    await recordRecoveryAnswer(r.q, 'juste', new Date(T0), base)
    await recordRecoveryAnswer(r.q, 'faux', new Date(T0), base)
    expect(await base.attempts.count()).toBe(0)
    expect((await base.errors.get(`${r.q.itemId}|${r.q.kind}`))?.count).toBe(1)
  })
})
