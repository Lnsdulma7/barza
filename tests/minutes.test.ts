import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import scenes1 from '../content/scenes/scenes-1.json'
import { BarzaDB } from '../src/db/db'
import { saveDailyGoal, saveDailyMinutes } from '../src/db/onboarding'
import { activeSecondsPerDay, loadXpContext } from '../src/db/xp-data'
import type { CardItem } from '../src/engine/packs'
import { buildComprehension, buildJourExercises, pickSpeakLines, planJour, type ScenesFile } from '../src/engine/jour'
import {
  activeSeconds, CAPS, dayValidated, freshFor, MINUTES_CHOICES, MINUTES_CUTOVER, minutesFor, minutesFromXpGoal, planMinutes, planSeconds,
  LADDER, streakSeconds, withMinutes, xpGoalFor, type MinutesSetting,
} from '../src/engine/minutes'
import { seededRng } from '../src/engine/quiz'
import { newCard } from '../src/engine/srs'
import { computeStreakFrom } from '../src/engine/xp'

let n = 0
const fresh = () => new BarzaDB(`minutes-test-${n++}`)

describe('répartition du budget', () => {
  it('chaque rythme tient dans son budget (à une demi-unité près) et ne retombe pas dessous de 80 %', () => {
    for (const m of MINUTES_CHOICES) {
      const p = planMinutes(m)
      expect(p.seconds).toBe(planSeconds(p))
      expect(p.seconds).toBeLessThanOrEqual(m * 60 + 20)
      // Au-delà du plafond des blocs (~21 min), « Encore 5 mots » prend le relais : le plan s'arrête au plafond.
      expect(p.seconds).toBeGreaterThanOrEqual(Math.min(m * 60 * 0.8, planMinutes(60).seconds))
    }
  })
  it('plus de minutes = jamais moins de chaque bloc, plafonds respectés', () => {
    let prev = planMinutes(5)
    for (const m of MINUTES_CHOICES.slice(1)) {
      const p = planMinutes(m)
      for (const k of ['due', 'fresh', 'exercises', 'compr', 'parlerLines'] as const) {
        expect(p[k]).toBeGreaterThanOrEqual(prev[k])
        expect(p[k]).toBeLessThanOrEqual(CAPS[k])
      }
      prev = p
    }
  })
  it('valeurs retenues (à recalibrer avec les temps mesurés)', () => {
    const rows = MINUTES_CHOICES.map((m) => { const p = planMinutes(m); return [m, p.due, p.fresh, p.exercises, p.compr, p.parlerLines] })
    // [minutes, cartes dues, mots nouveaux, exercices, compréhension, répliques] — oral fermé (2026-12-24) : aucune réplique
    expect(rows).toEqual([[5, 4, 3, 3, 2, 0], [10, 9, 4, 7, 3, 0], [15, 14, 5, 11, 3, 0], [30, 20, 5, 15, 3, 0]])
  })
  it('mots nouveaux : 3, 4 puis 5', () => {
    expect([5, 10, 15, 20, 30].map(freshFor)).toEqual([3, 4, 5, 5, 5])
  })
})

describe('réglage et historique', () => {
  it('crans proposés : 5, 10, 15, 30 ; le cran 20 reste valide pour un réglage déjà enregistré', () => {
    expect(MINUTES_CHOICES).toEqual([5, 10, 15, 30])
    expect(minutesFor({ dailyMinutes: [{ from: '2026-12-01', value: 20 }] }, '2026-12-23')).toBe(20)
    expect(minutesFromXpGoal(1200)).toBe(30)
    expect(minutesFromXpGoal(1000)).toBe(20) // ancien plafond : repli à 20, jamais 30 sans choix
  })
  it('un seul tableau de crans : minutes et XP équivalents restent cohérents', () => {
    expect(LADDER.map((l) => minutesFromXpGoal(l.xp))).toEqual(LADDER.map((l) => l.minutes))
    expect(MINUTES_CHOICES.map(xpGoalFor)).toEqual(LADDER.filter((l) => MINUTES_CHOICES.includes(l.minutes)).map((l) => l.xp))
  })
  it('ancien objectif en XP → minutes', () => {
    expect([200, 400, 600, 900, undefined].map(minutesFromXpGoal)).toEqual([5, 10, 15, 20, 10])
  })
  it('un changement s\'applique le lendemain, un retour au rythme en cours l\'annule', () => {
    const h1 = withMinutes(undefined, 15, '2026-12-23', { current: 10 })
    expect(h1).toEqual([{ from: '2026-12-24', value: 15 }])
    const p = { dailyMinutes: h1, dailyGoalXp: 400 }
    expect(minutesFor(p, '2026-12-23')).toBe(10)
    expect(minutesFor(p, '2026-12-24')).toBe(15)
    // Nouveau changement le même jour : remplace celui de demain.
    expect(withMinutes(h1, 5, '2026-12-23', { current: 10 })).toEqual([{ from: '2026-12-24', value: 5 }])
    expect(withMinutes(h1, 10, '2026-12-23', { current: 10 })).toEqual([])
  })
  it('premier choix immédiat, et fin de mois', () => {
    expect(withMinutes(undefined, 20, '2026-12-31', { current: 10, immediate: true })).toEqual([{ from: '2026-12-31', value: 20 }])
    expect(withMinutes(undefined, 20, '2026-12-31', { current: 10 })).toEqual([{ from: '2027-01-01', value: 20 }])
  })
  it('les jours passés gardent leur rythme d\'alors', () => {
    const h: MinutesSetting[] = [{ from: '2026-12-23', value: 5 }, { from: '2026-12-30', value: 20 }]
    const p = { dailyMinutes: h, dailyGoalXp: 400 }
    expect([minutesFor(p, '2026-12-22'), minutesFor(p, '2026-12-29'), minutesFor(p, '2026-12-30')]).toEqual([10, 5, 20])
  })
})

describe('minutes figées', () => {
  it('changer l\'objectif en XP ne bouge pas les jours passés', async () => {
    const db = fresh()
    await db.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40, dailyGoalXp: 400, onboarding: { version: 1, at: new Date() } })
    await saveDailyGoal(900, db, new Date(2026, 11, 24, 12))
    const p = (await db.profile.get('me'))!
    expect(minutesFor(p, '2026-12-23')).toBe(10)
    expect(minutesFor(p, '2026-12-24')).toBe(10)
    expect(minutesFor(p, '2026-12-25')).toBe(20)
  })
  it('au premier lancement le choix vaut dès aujourd\'hui', async () => {
    const db = fresh()
    await saveDailyGoal(200, db, new Date(2026, 11, 24, 12))
    expect(minutesFor((await db.profile.get('me'))!, '2026-12-24')).toBe(5)
  })
})

describe('temps actif', () => {
  const t = (s: number) => ({ at: 1_700_000_000_000 + s * 1000 })
  it('somme des écarts courts, pauses longues écartées', () => {
    expect(activeSeconds([t(0), t(30), t(60)])).toBe(25 + 30 + 30)
    expect(activeSeconds([t(0), t(30), t(1000), t(1020)])).toBe(25 + 30 + 25 + 20)
  })
  it('un geste seul compte son temps de réflexion, plafonné', () => {
    expect(activeSeconds([{ at: 5, ms: 8000 }])).toBe(8)
    expect(activeSeconds([{ at: 5, ms: 500_000 }])).toBe(90)
    expect(activeSeconds([])).toBe(0)
  })
  it('ordre indifférent', () => {
    expect(activeSeconds([t(60), t(0), t(30)])).toBe(activeSeconds([t(0), t(30), t(60)]))
  })
})

describe('série à mi-temps', () => {
  it('seuil = moitié du temps prévu', () => {
    expect(MINUTES_CHOICES.map(streakSeconds)).toEqual([150, 300, 450, 900])
  })
  it('avant la bascule c\'est l\'XP qui décide, après c\'est le temps', () => {
    expect(dayValidated('2026-12-22', 0, 10, true)).toBe(true)
    expect(dayValidated('2026-12-22', 9999, 10, false)).toBe(false)
    expect(dayValidated(MINUTES_CUTOVER, 299, 10, true)).toBe(false)
    expect(dayValidated(MINUTES_CUTOVER, 300, 10, false)).toBe(true)
  })
  it('une série existante n\'est pas cassée par la bascule', () => {
    const now = new Date(2026, 11, 24, 12)
    const st = computeStreakFrom(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'], now)
    expect(st.streak).toBe(4)
    expect(st.todayValidated).toBe(true)
  })
})

describe('plan de la session', () => {
  const items = (pack as { items: CardItem[] }).items
  const scenes = (scenes1 as ScenesFile).scenes
  const now = new Date('2026-12-11T10:00:00')
  const cards = items.flatMap((it, i) => [newCard(it.id, 'rec', new Date(now.getTime() + i)), newCard(it.id, 'prod', new Date(now.getTime() + i))])

  it('mots nouveaux limités par le budget', () => {
    for (const m of [5, 10, 20] as const) {
      const b = planMinutes(m)
      const p = planJour(cards, now, { scenes, doneScenes: new Set(), dueMax: b.due, freshMax: b.fresh })
      expect(p.fresh.length).toBeLessThanOrEqual(b.fresh)
      expect(p.fresh.length).toBeGreaterThan(0)
    }
  })
  it('exercices, compréhension et répliques suivent le budget', () => {
    const scene = scenes[0]
    const fresh = scene.words.map((w) => items.find((i) => i.id === w)!).filter(Boolean)
    for (const m of MINUTES_CHOICES) {
      const b = planMinutes(m)
      const ex = buildJourExercises(fresh, items, seededRng(1), scene, b.exercises)
      expect(ex).toHaveLength(b.exercises)
      expect(new Set(ex.map((e) => e.key)).size).toBe(ex.length)
      expect(buildComprehension(scene, scene.words, seededRng(2), b.compr).length).toBeLessThanOrEqual(b.compr)
      expect(pickSpeakLines(scene, scene.words, b.parlerLines).length).toBeLessThanOrEqual(b.parlerLines)
    }
  })
  it('clés uniques de 3 à 15 exercices, 1 ou 2 mots sans paires', () => {
    const scene = scenes[0]
    const words = scene.words.map((w) => items.find((i) => i.id === w)!).filter(Boolean)
    for (let c = 3; c <= 15; c++) {
      const ex = buildJourExercises(words, items, seededRng(c), scene, c)
      expect(new Set(ex.map((e) => e.key)).size).toBe(ex.length)
    }
    expect(buildJourExercises(words.slice(0, 2), items, seededRng(1), scene).length).toBeLessThanOrEqual(9)
  })
  it('sans budget, les valeurs d\'origine (9 exercices)', () => {
    const scene = scenes[0]
    const fresh = scene.words.map((w) => items.find((i) => i.id === w)!).filter(Boolean)
    expect(buildJourExercises(fresh, items, seededRng(1), scene)).toHaveLength(9)
  })
})


describe('base locale', () => {
  it('saveDailyMinutes : demain par défaut, immédiat au premier choix, XP et progression intactes', async () => {
    const db = fresh()
    await db.profile.put({ id: 'me', rank: 'B2', journeyStage: 'orhei', streakDays: 7, freezes: 1, dailyGoal: 40, dailyGoalXp: 400 })
    const now = new Date(2026, 11, 23, 12)
    await saveDailyMinutes(20, {}, db, now)
    let p = (await db.profile.get('me'))!
    expect(p).toMatchObject({ rank: 'B2', journeyStage: 'orhei', streakDays: 7, dailyGoalXp: 400 })
    expect(minutesFor(p, '2026-12-23')).toBe(10)
    expect(minutesFor(p, '2026-12-24')).toBe(20)
    await saveDailyMinutes(5, { immediate: true }, db, now)
    p = (await db.profile.get('me'))!
    expect(minutesFor(p, '2026-12-23')).toBe(5)
    expect(p.dailyGoalXp).toBe(200)
  })

  it('loadXpContext : série au temps actif après la bascule, XP avant', async () => {
    const db = fresh()
    await db.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40, dailyGoalXp: 400 })
    // Veille (22 déc.) : 250 XP figés → validée par l'XP (seuil 200).
    await db.xpLog.add({ at: new Date(2026, 11, 22), amount: 250, reason: 'jour', day: '2026-12-22', rules: 1 })
    const now = new Date(2026, 11, 23, 12)
    // Aujourd'hui : 11 gestes espacés de 30 s = 5 min 25 s ≥ 300 s (moitié de 10 min).
    for (let i = 0; i < 11; i++) await db.attempts.add({ itemId: 'x', exercise: 'taper', correct: true, at: new Date(2026, 11, 23, 10, 0, i * 30) })
    const ctx = await loadXpContext(now, db)
    expect(ctx.minutes).toBe(10)
    expect(ctx.todaySeconds).toBe(25 + 10 * 30)
    expect(ctx.validated.has('2026-12-22')).toBe(true)
    expect(ctx.validated.has('2026-12-23')).toBe(true)
    expect(ctx.streak.streak).toBe(2)
    expect((await activeSecondsPerDay(db)).get('2026-12-23')).toBe(325)
  })

  it('loadXpContext : trop peu de temps = jour non validé', async () => {
    const db = fresh()
    const now = new Date(2026, 11, 23, 12)
    for (let i = 0; i < 4; i++) await db.attempts.add({ itemId: 'x', exercise: 'taper', correct: true, at: new Date(2026, 11, 23, 10, 0, i * 30) })
    const ctx = await loadXpContext(now, db)
    expect(ctx.streak.todayValidated).toBe(false)
    expect(ctx.streakSeconds).toBe(300)
  })
})

describe('crédit du test d\'entrée', () => {
  it('valide la série du jour une seule fois, sans toucher à l\'historique', async () => {
    const { crediterTestEntree } = await import('../src/db/onboarding')
    const base = fresh()
    const now = new Date(2026, 11, 24, 10)
    expect(await crediterTestEntree(now, base)).toBe(true)
    expect(await crediterTestEntree(now, base)).toBe(false)
    expect((await activeSecondsPerDay(base)).get('2026-12-24')).toBe(streakSeconds(10))
  })
})
