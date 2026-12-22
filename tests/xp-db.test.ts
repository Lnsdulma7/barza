import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { Rating, State } from 'ts-fsrs'
import { BarzaDB } from '../src/db/db'
import { freezePastDays, grantTestBonus, loadXpContext } from '../src/db/xp-data'
import { exportAll, importAll } from '../src/db/backup-io'
import { recordLessonResult } from '../src/db/grammar-data'
import { newSkill, reviewSkill } from '../src/engine/skills'

let n = 0
const fresh = () => new BarzaDB(`xp-test-${n++}`)
const day = (d: number, h = 9, m = 0) => new Date(2026, 11, d, h, m)

/** Historique type d'avant la v0.11 : révisions et quiz sur trois jours (6, 7 et 9 décembre). */
async function seed(base: BarzaDB) {
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  const logs = []
  for (const d of [6, 7, 9]) for (let i = 0; i < 12; i++)
    logs.push({ cardId: `voc.t.m${i}#rec`, reviewedAt: day(d, 9, i), rating: Rating.Good as const, stateBefore: d === 6 ? State.New : State.Review, stabilityBefore: d === 6 ? 0 : 2 })
  await base.reviewLog.bulkAdd(logs)
  await base.attempts.bulkAdd([
    { itemId: 'voc.t.m1', exercise: 'qcm-rec', correct: true, verdict: 'juste', at: day(9, 10) },
    { itemId: 'voc.t.m2', exercise: 'taper', correct: false, verdict: 'faux', at: day(9, 10, 1) },
  ])
}

describe('XP en base', () => {
  it('fige les jours passés une seule fois, sans toucher à l’historique', async () => {
    const base = fresh()
    await seed(base)
    const now = day(10, 8)
    expect(await freezePastDays(now, base)).toBe(3)
    expect(await freezePastDays(now, base)).toBe(0)
    const rows = await base.xpLog.toArray()
    expect(rows.map((r) => r.day)).toEqual(['2026-12-06', '2026-12-07', '2026-12-09'])
    // 12 nouveaux mots (5 XP, combo dès le 5e) ; jour 9 : 12 révisions + 1 QCM.
    expect(rows[0].amount).toBe(4 * 5 + 8 * 6) // combo dès le 5e : 5 × 1,1 arrondi à 6
    expect(await base.reviewLog.count()).toBe(36)
  })

  it('total, objectif converti et série (le 6 sous 100 XP, le 8 manqué sans gel)', async () => {
    const base = fresh()
    await seed(base)
    const now = day(10, 8)
    await freezePastDays(now, base)
    const ctx = await loadXpContext(now, base)
    const sum = (await base.xpLog.toArray()).reduce((s, r) => s + r.amount, 0)
    expect(ctx.total).toBe(sum)
    expect(ctx.today).toBe(0)
    expect(ctx.goal).toBe(400)
    expect(ctx.streak).toMatchObject({ streak: 1, record: 1, yesterday: 'valide', todayValidated: false })
  })

  it('compte l’XP du jour en direct, sans la figer', async () => {
    const base = fresh()
    await seed(base)
    const ctx = await loadXpContext(day(9, 23), base)
    expect(ctx.today).toBeGreaterThan(100)
    expect(ctx.streak.todayValidated).toBe(true)
    expect(await base.xpLog.count()).toBe(0)
  })

  it('un jour figé ne bouge plus, même si l’historique change ensuite', async () => {
    const base = fresh()
    await seed(base)
    await freezePastDays(day(10, 8), base)
    const before = (await loadXpContext(day(10, 8), base)).total
    await base.reviewLog.where('reviewedAt').below(day(7)).delete()
    expect((await loadXpContext(day(10, 8), base)).total).toBe(before)
  })

  it('sauvegarde : les jours figés font l’aller-retour ; une sauvegarde v2 sans XP est recalculée à l’identique', async () => {
    const a = fresh()
    await seed(a)
    await freezePastDays(day(10, 8), a)
    const total = (await loadXpContext(day(10, 8), a)).total
    const file = await exportAll('0.11.0', 'manual', a)
    const b = fresh()
    await importAll(JSON.stringify(file), b)
    expect((await loadXpContext(day(10, 8), b)).total).toBe(total)
    // Sauvegarde d'avant la v0.11 : aucun jour figé.
    ;(file.data.xpLog as unknown[]).length = 0
    const c = fresh()
    const { buildBackup } = await import('../src/db/backup')
    await importAll(JSON.stringify(await buildBackup(file.data, { appVersion: '0.10.0' })), c)
    expect(await freezePastDays(day(10, 8), c)).toBe(3)
    expect((await loadXpContext(day(10, 8), c)).total).toBe(total)
  })

  it('rappel de leçon réussi à l’échéance : +15, une fois par jour', async () => {
    const base = fresh()
    const learned = reviewSkill(newSkill('lecon', 'lesson.cas.genitiv', day(1)), Rating.Good, day(1))
    await base.skills.put(learned)
    const now = new Date(learned.due.getTime() + 86_400_000)
    await recordLessonResult('lesson.cas.genitiv', 1, now, base)
    await recordLessonResult('lesson.cas.genitiv', 1, new Date(now.getTime() + 60_000), base)
    const ctx = await loadXpContext(new Date(now.getTime() + 120_000), base)
    expect(ctx.todayBonuses.map((b) => b.amount)).toEqual([15])
    expect(ctx.today).toBe(15)
  })

  it('pas de bonus pour une leçon pas encore due ou ratée', async () => {
    const base = fresh()
    const learned = reviewSkill(newSkill('lecon', 'lesson.x', day(1)), Rating.Good, day(1))
    await base.skills.put(learned)
    await recordLessonResult('lesson.x', 1, new Date(learned.due.getTime() - 60_000), base)
    await recordLessonResult('lesson.x', 0.3, new Date(learned.due.getTime() + 86_400_000), base)
    expect(await base.xpLog.count()).toBe(0)
  })
})

describe('bonus de bienvenue (test de niveau)', () => {
  it('offre l’XP jusqu’au curseur, valide la série, une seule fois', async () => {
    const base = fresh()
    const now = day(9, 8)
    const r = await grantTestBonus(now, base)
    expect(r).toMatchObject({ before: 0, offered: 100, after: 100, goal: 200, streakDay: 1 })
    expect(await grantTestBonus(now, base)).toBeNull()
    expect(await base.xpLog.filter((e) => e.reason === 'bonus:test-niveau').count()).toBe(1)
  })

  it('rien à offrir si le curseur est déjà atteint (ex. test refait plus tard dans la journée)', async () => {
    const base = fresh()
    const now = day(9, 8)
    await base.attempts.bulkAdd(Array.from({ length: 30 }, (_, i) => ({ itemId: `x${i}`, exercise: 'qcm-rec', correct: true, verdict: 'juste' as const, at: new Date(now.getTime() + i) })))
    expect((await loadXpContext(now, base)).today).toBeGreaterThanOrEqual(100)
    expect(await grantTestBonus(now, base)).toBeNull()
    expect(await base.xpLog.count()).toBe(0)
  })
})
