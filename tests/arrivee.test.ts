import { describe, expect, it } from 'vitest'
import { arrivees, capMots, cartesFaciles, detecterRevanches, joursAbsence, joursGeles, motsAppris, palierSerie, retourTon, type ArriveeInput } from '../src/engine/arrivee'
import { semaineRecente } from '../src/engine/celebration'
import { computeStreak, dayKey } from '../src/engine/xp'
import { State } from 'ts-fsrs'
import type { StoredCard } from '../src/engine/srs'

const now = new Date(2026, 11, 17, 9, 0)
const d = (n: number, h = 12) => new Date(2026, 11, 17 - n, h)
const key = (n: number) => dayKey(new Date(2026, 11, 17 - n))

function base(over: Partial<ArriveeInput> = {}): ArriveeInput {
  return {
    now, lastActiveDay: key(1), todayXp: 0, streak: computeStreak(new Map(), now), doneDays: [], learned: 10, maitrises: 5,
    themes: [], revanches: [], week: [], seen: new Set(), ...over,
  }
}

describe('Retour', () => {
  it('3 tons selon les jours sans activité, rien en dessous de 5', () => {
    expect(joursAbsence(key(1), '2026-12-17')).toBe(0)
    expect(joursAbsence('2026-12-10', '2026-12-17')).toBe(6)
    expect(retourTon(4)).toBeUndefined()
    expect(retourTon(5)).toBe('a')
    expect(retourTon(13)).toBe('a')
    expect(retourTon(14)).toBe('b')
    expect(retourTon(29)).toBe('b')
    expect(retourTon(30)).toBe('c')
  })
  it('une fois par absence, et seulement avant la première séance du jour', () => {
    const lastActiveDay = '2026-11-28'
    expect(arrivees(base({ lastActiveDay }))[0]).toMatchObject({ kind: 'retour', ton: 'b' })
    expect(arrivees(base({ lastActiveDay, seen: new Set([`retour:${lastActiveDay}`]) }))).toEqual([])
    expect(arrivees(base({ lastActiveDay, todayXp: 30 }))).toEqual([])
  })
  it("page Gel : hier sauvé par un gel, jusqu'à la validation de la journée (remplace l'ancienne reprise après un gel)", () => {
    const days = new Map<string, number>()
    for (let i = 8; i >= 2; i--) days.set(key(i), 120)
    const streak = computeStreak(days, now)
    expect(streak.yesterday).toBe('gel')
    const p = arrivees(base({ streak, lastActiveDay: key(2) }))
    expect(p[0]).toMatchObject({ kind: 'gel', jours: 1, streak: streak.streak })
    expect(p[0].marks).toEqual([`gel:${key(1)}`])
    // déjà vue, ou journée déjà validée : rien
    const gels = (i: ReturnType<typeof base>) => arrivees(i).filter((p) => p.kind === 'gel')
    expect(gels(base({ streak, lastActiveDay: key(2), seen: new Set([`gel:${key(1)}`]) }))).toEqual([])
    expect(gels(base({ streak: { ...streak, todayValidated: true }, lastActiveDay: key(2) }))).toEqual([])
    // même après quelques XP aujourd'hui : le gel reste à montrer tant que la série n'est pas validée
    expect(arrivees(base({ streak, lastActiveDay: key(2), todayXp: 30 }))[0]).toMatchObject({ kind: 'gel' })
  })
  it("deux jours gelés d'affilée : une seule page Gel", () => {
    const days = new Map<string, number>()
    for (let i = 16; i >= 3; i--) days.set(key(i), 120) // 14 jours : 2 gels gagnés
    const streak = computeStreak(days, now)
    expect(streak.frozenDays).toEqual([key(2), key(1)])
    expect(joursGeles(streak.frozenDays, key(1))).toBe(2)
    expect(arrivees(base({ streak, lastActiveDay: key(3) }))[0]).toMatchObject({ kind: 'gel', jours: 2 })
  })
  it('joursGeles : 0 sans gel hier, 1 pour un jour isolé', () => {
    expect(joursGeles([], key(1))).toBe(0)
    expect(joursGeles([key(3)], key(1))).toBe(0)
    expect(joursGeles([key(3), key(1)], key(1))).toBe(1)
  })
})

describe('Série', () => {
  const run = (n: number, today = false) => {
    const days = new Map<string, number>()
    for (let i = today ? 0 : 1; i < n + (today ? 0 : 1); i++) days.set(key(i), 120)
    return computeStreak(days, now)
  }
  it('paliers 7, 14, 30, 60, 100', () => {
    expect(palierSerie(6)).toBeUndefined()
    expect(palierSerie(7)).toBe(7)
    expect(palierSerie(59)).toBe(30)
    expect(palierSerie(150)).toBe(100)
  })
  it('montrée avant la séance du jour, avec la semaine et le total', () => {
    const streak = run(7)
    expect(streak.runStart).toBe(key(7))
    const doneDays = Array.from({ length: 7 }, (_, i) => key(i + 1))
    const week = semaineRecente(now, new Map(doneDays.map((k) => [k, 120])), [])
    const p = arrivees(base({ streak, doneDays, week }))
    expect(p).toHaveLength(1)
    expect(p[0]).toMatchObject({ kind: 'serie', palier: 7, semaine: 6, total: 7 })
  })
  it('pas le jour même (La flamme fête déjà) ni deux fois, et une nouvelle série redonne la page', () => {
    expect(arrivees(base({ streak: run(7, true) }))).toEqual([])
    const streak = run(7)
    expect(arrivees(base({ streak, seen: new Set([`serie:7:${streak.runStart}`]) }))).toEqual([])
    expect(arrivees(base({ streak, seen: new Set([`serie:7:2026-01-01`]) }))).toHaveLength(1)
  })
  it('à 30 jours, les paliers plus bas sont marqués vus avec lui', () => {
    const p = arrivees(base({ streak: run(30) }))[0]
    expect(p.kind === 'serie' && p.marks).toHaveLength(3)
  })
})

describe('Cap', () => {
  it('mots appris : cartes réussies au moins 2 fois', () => {
    const log = [
      { cardId: 'a#rec', rating: 3 }, { cardId: 'a#prod', rating: 3 },
      { cardId: 'b#rec', rating: 1 }, { cardId: 'b#rec', rating: 3 },
      { cardId: 'c#rec', rating: 4 }, { cardId: 'c#rec', rating: 2 }, { cardId: 'c#rec', rating: 2 },
    ]
    expect([...motsAppris(log)].sort()).toEqual(['a', 'c'])
  })
  it('le plus haut cap non vu, les plus bas marqués vus avec lui', () => {
    expect(capMots(24)).toBeUndefined()
    expect(capMots(120)).toBe(100)
    const p = arrivees(base({ learned: 120 }))[0]
    expect(p).toMatchObject({ kind: 'cap', cap: 100 })
    expect(p.kind === 'cap' && p.marks).toEqual(['cap:25', 'cap:50', 'cap:100'])
    expect(arrivees(base({ learned: 120, seen: new Set(['cap:100']) }))).toEqual([])
    expect(arrivees(base({ learned: 260, seen: new Set(['cap:100']) }))[0]).toMatchObject({ kind: 'cap', cap: 250 })
  })
  it('un thème maîtrisé à 80 % donne une variante, une seule fois', () => {
    const themes = [{ id: 'famille', label: 'Famille', pct: 0.85 }]
    expect(arrivees(base({ themes }))[0]).toMatchObject({ kind: 'cap', key: 'theme:famille' })
    expect(arrivees(base({ themes, seen: new Set(['theme:famille']) }))).toEqual([])
  })
})

describe('Revanche', () => {
  const t = (n: number, ok: boolean, h = 12) => ({ itemId: 'verb.lua', tense: 'prezent', correct: ok, at: d(n, h) })
  it('3 ratés (sur 2 jours) puis 2 réussites sur 2 jours différents', () => {
    const r = detecterRevanches([t(9, false), t(9, false, 14), t(7, false), t(3, true), t(2, true)], now)
    expect(r).toEqual([{ verbId: 'verb.lua', tense: 'prezent', day: key(2), essais: [false, false, false, true, true] }])
  })
  it('pas de revanche : 2 réussites le même jour, trop peu de ratés, ou échec après', () => {
    expect(detecterRevanches([t(9, false), t(8, false), t(7, false), t(2, true), t(2, true, 15)], now)).toEqual([])
    expect(detecterRevanches([t(9, false), t(8, false), t(3, true), t(2, true)], now)).toEqual([])
    expect(detecterRevanches([t(9, false), t(8, false), t(7, false), t(3, true), t(2, true), t(1, false)], now)).toEqual([])
    expect(detecterRevanches([t(9, false, 10), t(9, false, 11), t(9, false, 12), t(3, true), t(2, true)], now)).toEqual([])
  })
  it('les échecs de plus de 30 jours avant ne comptent pas', () => {
    expect(detecterRevanches([t(60, false), t(59, false), t(58, false), t(3, true), t(2, true)], now)).toEqual([])
  })
  it('une par jour, jamais deux jours de suite', () => {
    const revanches = [{ verbId: 'v', tense: 'prezent', day: key(2), essais: [false, true, true] }]
    expect(arrivees(base({ revanches }))[0]).toMatchObject({ kind: 'revanche' })
    expect(arrivees(base({ revanches, lastRevancheAt: d(1) }))).toEqual([])
    expect(arrivees(base({ revanches, lastRevancheAt: d(2) }))).toHaveLength(1)
  })
})

describe('file', () => {
  const days = new Map<string, number>()
  for (let i = 1; i <= 7; i++) days.set(key(i), 120)
  const streak = computeStreak(days, now)
  it('Retour, Cap, Revanche, Série dans cet ordre, 3 au plus', () => {
    const p = arrivees(base({
      lastActiveDay: '2026-12-01', learned: 120, streak,
      revanches: [{ verbId: 'v', tense: 'prezent', day: key(2), essais: [false, true, true] }], doneDays: [],
    }))
    expect(p.map((x) => x.kind)).toEqual(['retour', 'cap', 'revanche'])
    expect(arrivees(base({ learned: 120, streak, revanches: [{ verbId: 'v', tense: 'prezent', day: key(2), essais: [false, true, true] }] })).map((x) => x.kind)).toEqual(['cap', 'revanche', 'serie'])
  })
  it('rien au tout premier lancement', () => {
    expect(arrivees(base({ lastActiveDay: undefined, learned: 0 }))).toEqual([])
  })
})

describe('5 cartes faciles', () => {
  const c = (id: string, stability: number, over: Partial<StoredCard> = {}): StoredCard => ({
    id: `${id}#rec`, itemId: id, direction: 'rec', due: d(3), stability, difficulty: 5, scheduledDays: 5, learningSteps: 0, reps: 3, lapses: 0,
    state: State.Review, leech: false, createdAt: d(30), ...over,
  })
  it('les mieux connues parmi celles à revoir, jamais de nouvelles ni de sangsues', () => {
    const cards = [c('a', 3), c('b', 30), c('c', 12), c('d', 50, { leech: true }), c('e', 8, { state: State.New }), c('f', 20, { due: d(-2) }), c('g', 9), c('h', 15), c('i', 4)]
    expect(cartesFaciles(cards, now).map((x) => x.itemId)).toEqual(['b', 'h', 'c', 'g', 'i'])
  })

  it('une seule carte par mot : la mieux connue des deux sens', () => {
    const cards = [c('a', 3), c('b', 30), c('b', 40, { id: 'b#prod', direction: 'prod' }), c('c', 12), c('c', 5, { id: 'c#prod', direction: 'prod' }), c('d', 9), c('e', 8), c('f', 7)]
    const faciles = cartesFaciles(cards, now)
    expect(faciles.map((x) => x.id)).toEqual(['b#prod', 'c#rec', 'd#rec', 'e#rec', 'f#rec'])
  })
})
