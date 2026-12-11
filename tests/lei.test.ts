import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { chrono } from '../src/engine/chrono'
import { gradeOf, gradeSession, pileSize, sessionLei, targetMs, type Answer } from '../src/engine/lei'
import { BarzaDB } from '../src/db/db'
import { leiBalance, settleSession, syncLeiBonuses } from '../src/db/lei-data'
import type { XpAward } from '../src/engine/xp'

const ok = (ms?: number, exercise = 'qcm-ro-fr'): Answer => ({ outcome: 'juste', ms, exercise, firstTry: true })
const ko = (): Answer => ({ outcome: 'faux', exercise: 'qcm-ro-fr', firstTry: true })
const award = (repeat = 1, level = 'B1', mastered = false) => ({ repeat, event: { level, mastered } }) as unknown as XpAward

describe('note de fin d’exercice', () => {
  it('seuils D → S+ (S+ exige zéro faute)', () => {
    expect(gradeOf(49, 0)).toBe('D')
    expect(gradeOf(50, 0)).toBe('C')
    expect(gradeOf(65, 0)).toBe('B')
    expect(gradeOf(80, 0)).toBe('A')
    expect(gradeOf(90, 0)).toBe('S')
    expect(gradeOf(97, 0)).toBe('S+')
    expect(gradeOf(99, 1)).toBe('S')
  })

  it('tout juste mais lent = A : le temps ne retire jamais rien', () => {
    const g = gradeSession(Array.from({ length: 12 }, () => ok(60_000)))!
    expect(g.rhythm).toBe(0)
    expect(g.precision).toBe(80)
    expect(g.grade).toBe('A')
  })

  it('le rythme compte à la cible pour 10, au double pour 0, linéaire entre les deux', () => {
    expect(gradeSession([ok(6000)])!.rhythm).toBe(10)
    expect(gradeSession([ok(3000)])!.rhythm).toBe(10)
    expect(gradeSession([ok(9000)])!.rhythm).toBe(5)
    expect(gradeSession([ok(12000)])!.rhythm).toBe(0)
  })

  it('pas de chrono (révisions) : 10 points fixes, les réponses fausses ne comptent pas dans le temps', () => {
    const g = gradeSession([{ outcome: 'juste', exercise: 'revision' }, { outcome: 'juste' }])!
    expect(g.untimed).toBe(true)
    expect(g.rhythm).toBe(10)
    expect(gradeSession([ok(6000), { ...ko(), ms: 60_000 }])!.rhythm).toBe(10)
  })

  it('rattrapage : +5 par ancienne erreur réussie du premier coup, plafonné à 10', () => {
    const miss = (firstTry = true): Answer => ({ ...ok(5000), missedBefore: true, firstTry })
    expect(gradeSession([miss(), ok(5000)])!.catchUp).toBe(5)
    expect(gradeSession([miss(), miss(), miss()])!.catchUp).toBe(10)
    expect(gradeSession([miss(false)])!.catchUp).toBe(0)
    expect(gradeSession([{ ...ko(), missedBefore: true }])!.catchUp).toBe(0)
  })

  it('S+ : tout juste, rapide, avec du rattrapage', () => {
    const g = gradeSession([{ ...ok(4000), missedBefore: true }, { ...ok(4000), missedBefore: true }, ...Array.from({ length: 8 }, () => ok(4000))])!
    expect(g.score).toBe(100)
    expect(g.grade).toBe('S+')
  })

  it('presque juste compte pour moitié dans la précision', () => {
    const g = gradeSession([ok(5000), { outcome: 'presque', exercise: 'qcm-ro-fr', ms: 5000 }])!
    expect(g.precision).toBe(60)
  })

  it('cibles par type d’exercice', () => {
    expect(targetMs('qcm-fr-ro')).toBe(6000)
    expect(targetMs('taper')).toBe(15000)
    expect(targetMs('gram:trous')).toBe(12000)
    expect(targetMs('conj-tableau:prezent')).toBe(5000)
    expect(targetMs('conj-sprint:prezent')).toBe(7000)
    expect(targetMs('revision')).toBeUndefined()
  })
})

describe('lei d’une session', () => {
  it('barème pour 10 questions, 20 comptées au plus', () => {
    const ten = Array.from({ length: 10 }, () => award())
    expect(sessionLei('D', ten)).toBe(1)
    expect(sessionLei('B', ten)).toBe(5)
    expect(sessionLei('S+', ten)).toBe(16)
    expect(sessionLei('S', Array.from({ length: 20 }, () => award()))).toBe(24)
    expect(sessionLei('S', Array.from({ length: 40 }, () => award()))).toBe(24)
  })

  it('anti-farming, niveau et mots maîtrisés comme l’XP', () => {
    expect(sessionLei('A', Array.from({ length: 10 }, () => award(0.5)))).toBe(4)
    expect(sessionLei('A', Array.from({ length: 10 }, () => award(0)))).toBe(0)
    expect(sessionLei('A', Array.from({ length: 10 }, () => award(1, 'C1')))).toBe(11)
    expect(sessionLei('A', Array.from({ length: 10 }, () => award(1, 'B1', true)))).toBe(4)
  })

  it('refaire 10 fois le même quiz parfait rapporte bien moins que 10 fois', () => {
    const total = [1, 0.5, 0.25, 0, 0, 0, 0, 0, 0, 0].reduce((n, r) => n + sessionLei('S+', Array.from({ length: 15 }, () => award(r))), 0)
    expect(total).toBe(24 + 12 + 6)
  })

  it('tas de pièces : proportionnel, 15 pièces au plus', () => {
    expect(pileSize(0)).toBe(0)
    expect(pileSize(1)).toBe(1)
    expect(pileSize(10)).toBe(5)
    expect(pileSize(500)).toBe(15)
  })
})

describe('chronomètre', () => {
  it('exclut le temps d’écoute et ne se lit qu’une fois', () => {
    chrono.start(0)
    chrono.pause(1000)
    chrono.resume(4000)
    expect(chrono.take(6000)).toBe(3000)
    expect(chrono.take(7000)).toBeUndefined()
  })
  it('audio déjà en cours à l’affichage : le chrono part en pause', () => {
    chrono.pause(0)
    chrono.start(100)
    chrono.resume(2100)
    expect(chrono.take(5100)).toBe(3000)
  })
})

let n = 0
const fresh = () => new BarzaDB(`lei-test-${n++}`)
const at = (h: number, m: number, s = 0) => new Date(2026, 11, 10, h, m, s)

async function quiz(base: BarzaDB, start: Date, verdicts: ('juste' | 'faux')[], ms = 4000, item = (i: number) => `voc.t.m${i}`) {
  await base.attempts.bulkAdd(verdicts.map((v, i) => ({ itemId: item(i), exercise: 'qcm-ro-fr', correct: v === 'juste', verdict: v, at: new Date(start.getTime() + (i + 1) * 5000), ms })))
}

describe('lei en base', () => {
  it('crédite une session une seule fois et garde la note', async () => {
    const base = fresh()
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40, dailyGoalXp: 900 })
    const since = at(9, 0)
    await quiz(base, since, Array(10).fill('juste'))
    const r = (await settleSession(since, at(9, 5), base))!
    expect(r.grade.grade).toBe('S')
    expect(r.lei).toBe(12)
    const again = (await settleSession(since, at(9, 6), base))!
    expect(again.lei).toBe(12)
    expect(await leiBalance(base)).toBe(12)
  })

  it('rattrapage d’une erreur d’un jour passé, record battu, objectif du jour', async () => {
    const base = fresh()
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40, dailyGoalXp: 200 })
    await base.attempts.add({ itemId: 'voc.t.x0', exercise: 'taper', correct: false, verdict: 'faux', at: new Date(2026, 11, 8, 9) })
    const s1 = at(9, 0)
    await quiz(base, s1, [...Array(8).fill('juste'), 'faux', 'faux'], 4000)
    const r1 = (await settleSession(s1, at(9, 2), base))!
    expect(r1.record).toBe(false)
    const s2 = at(10, 0)
    await quiz(base, s2, Array(10).fill('juste'), 4000, (i) => (i === 0 ? 'voc.t.x0' : `voc.t.n${i}`))
    const r2 = (await settleSession(s2, at(10, 2), base))!
    expect(r2.grade.catchUp).toBe(5)
    // 80 + 10 + 5 = 95 : S (S+ demande 97)
    expect(r2.grade.grade).toBe('S')
    expect(r2.record).toBe(true)
    expect(r2.gains.map((g) => g.reason)).toContain('lei:record')
    // 10 + 10 QCM à 4 XP (+ combo) dépassent 200 XP ? Non : l'objectif n'est pas encore atteint.
    expect(r2.gains.map((g) => g.reason)).not.toContain('lei:objectif')
  })

  it('un deuxième essai après correction ne compte pas dans la note', async () => {
    const base = fresh()
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
    const since = at(9, 0)
    await quiz(base, since, [...Array(9).fill('juste'), 'faux'])
    await base.attempts.add({ itemId: 'voc.t.m9', exercise: 'qcm-ro-fr', correct: true, verdict: 'juste', at: at(9, 1), ms: 3000 })
    const r = (await settleSession(since, at(9, 5), base))!
    expect(r.grade.n).toBe(10)
    expect(r.grade.faults).toBe(1)
  })

  it('étapes et paliers déjà fêtés rapportent leurs lei une fois', async () => {
    const base = fresh()
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'orhei', streakDays: 0, freezes: 0, dailyGoal: 40 })
    await base.achievements.bulkPut([{ id: 'etape:orhei', at: at(8, 0) }, { id: 'palier:B1-2', at: at(8, 0) }, { id: 'boss.conj.irreguliers-1', at: at(8, 0) }])
    const g = await syncLeiBonuses(at(9, 0), base)
    expect(g.map((x) => x.amount).sort()).toEqual([100, 50])
    expect(await syncLeiBonuses(at(9, 1), base)).toEqual([])
    expect(await leiBalance(base)).toBe(150)
  })

  it('les lei ne comptent jamais dans l’XP', async () => {
    const { loadXpContext } = await import('../src/db/xp-data')
    const base = fresh()
    await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
    await base.achievements.put({ id: 'palier:B1-2', at: at(8, 0) })
    await syncLeiBonuses(at(9, 0), base)
    expect((await loadXpContext(at(9, 0), base)).total).toBe(0)
  })
})
