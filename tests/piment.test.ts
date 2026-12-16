// v0.16.3 : nouveaux objets (VALIDÉ par Léo le 2026-12-12) : potion verte, épée, sablier et objets piment.
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import { BarzaDB } from '../src/db/db'
import { drink } from '../src/db/objets-data'
import { readHearts, loseHeart } from '../src/db/hearts-data'
import { recordQuizAnswer } from '../src/db/quiz-data'
import { addObjet, EMPTY_INVENTORY, OBJET_FAMILLES, OBJET_IDS, OBJETS } from '../src/engine/objets'
import { indexItems, type CardItem } from '../src/engine/packs'
import { allowedKinds, boostField, boostPct, clashes, piment, respin, sablierMs, strictVerdict } from '../src/engine/piment'
import { buildQuiz, DEFAULT_QUIZ_CONFIG, seededRng, skipQuiz, startQuiz, answerQuiz } from '../src/engine/quiz'
import { skipGram, startGramSession } from '../src/engine/grammar'
import { attemptEvent, scoreDay, summarizeSession, type XpEvent } from '../src/engine/xp'
import type { Pack } from '../src/engine/content-types'

const items = [...indexItems([pack as unknown as Pack]).values()] as CardItem[]
let n = 0
const fresh = async () => {
  const base = new BarzaDB(`piment-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}
const T0 = new Date(2026, 11, 12, 9)

describe('objets de la v0.16.3', () => {
  it('super potion garde son id ; potion verte, épée, sablier et piments rangés par famille', () => {
    expect(OBJETS.potion.nom).toBe('Super potion')
    expect(OBJETS['potion-verte'].nom).toBe('Potion')
    expect(OBJET_FAMILLES.flatMap((f) => f.ids).sort()).toEqual([...OBJET_IDS].sort())
  })

  it('potion verte : +1 cœur, seulement avec au moins 1 cœur', async () => {
    const base = await fresh()
    const p = await base.profile.get('me')
    await base.profile.put({ ...p!, objets: addObjet(EMPTY_INVENTORY, 'potion-verte', 2) })
    await loseHeart(T0.getTime(), base)
    expect(await drink('potion-verte', T0.getTime(), base)).toBe(5)
    for (let i = 0; i < 5; i++) await loseHeart(T0.getTime(), base)
    expect(await drink('potion-verte', T0.getTime(), base)).toBeUndefined()
    expect((await readHearts(T0.getTime(), base)).count).toBe(0)
  })
})

describe('sablier (serré, 1,5 × la cible du rythme)', () => {
  it('temps par type', () => {
    expect(sablierMs('qcm-ro-fr')).toBe(9000)
    expect(sablierMs('taper')).toBe(22000)
    expect(sablierMs('gram:cloze')).toBe(18000)
    expect(sablierMs('conj-tableau:prezent')).toBe(8000)
    expect(sablierMs('conj-roulette')).toBe(10000)
  })
})

describe('piments', () => {
  it('bonus additionnés, plafond +100 %', () => {
    expect(boostPct(['sablier'])).toBe(50)
    expect(boostPct(['sablier', 'clochette'])).toBe(80)
    expect(boostPct(['sablier', 'ardei', 'aiguille'])).toBe(100)
  })
  it('clochette incompatible avec ardei et miroir', () => {
    expect(clashes('clochette', 'ardei')).toBe(true)
    expect(clashes('miroir', 'clochette')).toBe(true)
    expect(clashes('sablier', 'aiguille')).toBe(false)
  })
  it('aiguille : presque juste devient faux', () => {
    expect(strictVerdict('presque', true)).toBe('faux')
    expect(strictVerdict('presque', false)).toBe('presque')
    expect(strictVerdict('juste', true)).toBe('juste')
  })
  it('types permis et questions refaites sur les mêmes mots', () => {
    expect(allowedKinds(['sablier'])).toBeUndefined()
    expect(allowedKinds(['ardei', 'miroir'])).toEqual(['taper', 'ordre'])
    const rng = seededRng(3)
    const qs = buildQuiz(items.slice(0, 10), items, { ...DEFAULT_QUIZ_CONFIG, length: 10 }, rng)
    const ardei = respin(qs, items, allowedKinds(['ardei'])!, rng)
    expect(ardei.map((q) => q.itemId)).toEqual(qs.map((q) => q.itemId))
    expect(ardei.map((q) => q.key)).toEqual(qs.map((q) => q.key))
    expect(ardei.every((q) => !q.choices)).toBe(true)
    const cloche = respin(qs, items, allowedKinds(['clochette'])!, rng)
    expect(cloche.every((q) => q.kind === 'qcm-ro-fr')).toBe(true)
  })
  it('bonus enregistré sur une bonne réponse seulement, puis compté dans l’XP', async () => {
    expect(boostField('juste', 50)).toEqual({ boost: 50 })
    expect(boostField('faux', 50)).toEqual({})
    expect(boostField('juste', 0)).toEqual({})
    const base = await fresh()
    const q = buildQuiz(items.slice(0, 1), items, { ...DEFAULT_QUIZ_CONFIG, kinds: ['taper'], length: 1 }, seededRng(1))[0]
    piment.set(80)
    await recordQuizAnswer(q, 'juste', q.answer, T0, base, 1000)
    piment.clear()
    await recordQuizAnswer(q, 'juste', q.answer, new Date(T0.getTime() + 60_000), base, 1000)
    const [a, b] = await base.attempts.toArray()
    expect(a.boost).toBe(80)
    expect(b.boost).toBeUndefined()
  })
  it('XP : +X % sur la base, à part du combo', () => {
    const e = (boost?: number): XpEvent => attemptEvent({ itemId: 'x', exercise: 'taper', correct: true, verdict: 'juste', at: T0, ...(boost ? { boost } : {}) })!
    const [plain] = scoreDay([e()])
    const [hot] = scoreDay([e(50)])
    expect(hot.xp).toBe(Math.round(plain.xp * 1.5))
    expect(hot.boostXp).toBe(hot.xp - plain.xp)
    const sum = summarizeSession([hot], new Date(T0.getTime() - 1))
    expect(sum.boostXp).toBe(hot.boostXp)
    expect(sum.lines[0].xp).toBe(plain.xp)
    const [miss] = scoreDay([{ ...e(50), outcome: 'faux' }])
    expect(miss.xp).toBe(0)
  })
})

describe('épée', () => {
  it('quiz : la question sort du total et ne revient pas', () => {
    const qs = buildQuiz(items.slice(0, 4), items, { ...DEFAULT_QUIZ_CONFIG, length: 4 }, seededRng(5))
    const s = skipQuiz(startQuiz(qs))
    expect(s.total).toBe(3)
    expect(s.queue).toHaveLength(3)
    expect(s.answered).toHaveLength(0)
    // Un retour d'erreur tranché reste compté.
    const missed = answerQuiz(startQuiz(qs.slice(0, 1)), 'faux')
    const cut = skipQuiz(missed)
    expect(cut.total).toBe(1)
    expect(cut.queue).toHaveLength(0)
  })
  it('grammaire : pareil', () => {
    const q = { key: 'a', exerciseId: 'a' } as never
    const s = skipGram(startGramSession([q, { key: 'b', exerciseId: 'b' } as never]))
    expect(s.total).toBe(1)
    expect(s.queue).toHaveLength(1)
  })
})
