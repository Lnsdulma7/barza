import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { computeStats, exploitAccessories, loadSucces, syncSucces } from '../src/db/succes-data'
import { leiBalance } from '../src/db/lei-data'
import { winMinigame } from '../src/db/hearts-data'
import { winBoss } from '../src/db/objets-data'
import {
  achievementId, countCatchUps, isMartie, longestRun, newBadges, niveauOf, progressOf, SUCCES, SUCCES_BY_ID, TOTAL_BADGES, type SuccesStats,
} from '../src/engine/succes'
import { dayKey } from '../src/engine/xp'

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`succes-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}
const T0 = new Date(2026, 11, 11, 9)
const ZERO: SuccesStats = { bestStreak: 0, goals: 0, masteredWords: 0, leechesTamed: 0, catchUps: 0, lessons: 0, perfectLessons: 0, verbs: 0, sprint: 0, stages: 0, bosses: 0, allies: 0, splus: 0, combo: 0, records: 0, minigames: 0 }

describe('succès : définitions', () => {
  it('16 succès, 48 badges, seuils croissants, ids uniques, 3 accessoires', () => {
    expect(SUCCES).toHaveLength(16)
    expect(TOTAL_BADGES).toBe(48)
    expect(new Set(SUCCES.map((s) => s.id)).size).toBe(16)
    for (const s of SUCCES) expect(s.seuils[0] < s.seuils[1] && s.seuils[1] < s.seuils[2]).toBe(true)
    expect(SUCCES.filter((s) => s.accessoire).map((s) => s.accessoire!.value).sort()).toEqual(['caciula', 'couronne', 'raisin'])
  })

  it('niveaux et jauge', () => {
    const fidele = SUCCES_BY_ID.get('fidele')!
    expect(niveauOf(fidele, 6)).toBe(-1)
    expect(niveauOf(fidele, 7)).toBe(0)
    expect(niveauOf(fidele, 30)).toBe(1)
    expect(niveauOf(fidele, 500)).toBe(2)
    expect(progressOf(fidele, 12)).toEqual({ niveau: 0, next: 30, ratio: 0.4 })
    expect(progressOf(fidele, 120).next).toBeUndefined()
  })

  it('newBadges donne bronze et argent d’un coup, sans redonner ce qui est acquis', () => {
    const got = newBadges({ ...ZERO, masteredWords: 120 }, new Set([achievementId('mots', 0)]))
    expect(got.map((b) => [b.succes.id, b.niveau])).toEqual([['mots', 1]])
    expect(newBadges(ZERO, new Set())).toEqual([])
  })

  it('plus longue série de jours consécutifs', () => {
    expect(longestRun(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06'])).toBe(3)
    expect(longestRun(['2026-02-28', '2026-03-01'])).toBe(2)
    expect(longestRun([])).toBe(0)
  })

  it('rattrapage : juste un jour après une erreur, une fois par erreur', () => {
    const d = (day: number, h = 9) => new Date(2026, 11, day, h)
    const ev = [
      { at: d(1), key: 'a', outcome: 'faux' },
      { at: d(1, 10), key: 'a', outcome: 'juste' }, // même jour : ne compte pas
      { at: d(2), key: 'a', outcome: 'juste' },
      { at: d(3), key: 'a', outcome: 'juste' }, // déjà rattrapée
      { at: d(3), key: 'b', outcome: 'juste' },
    ]
    expect(countCatchUps(ev, dayKey)).toBe(1)
  })

  it('mărțișor : seulement en mars', () => {
    expect(isMartie(new Date(2027, 2, 1))).toBe(true)
    expect(isMartie(new Date(2027, 3, 1))).toBe(false)
  })
})

describe('succès : base locale', () => {
  it('boss vaincu : badge bronze « Chasseur de boss », 10 lei, raisin gagné, une seule fois', async () => {
    const base = await fresh()
    await winBoss('zmeu', T0, base)
    const before = await leiBalance(base)
    const got = await syncSucces(T0, base)
    expect(got.map((b) => achievementId(b.succes.id, b.niveau))).toContain('succes:boss:bronze')
    expect(await leiBalance(base)).toBe(before + got.reduce((s, b) => s + [10, 25, 50][b.niveau], 0))
    expect(await syncSucces(T0, base)).toEqual([])
    const acc = await exploitAccessories(T0, base)
    expect(acc.find((a) => a.value === 'raisin')!.earned).toBe(true)
    expect(acc.find((a) => a.value === 'caciula')!.earned).toBe(false)
    const view = await loadSucces(T0, base)
    expect(view.got.has('succes:boss:bronze')).toBe(true)
  })

  it('jeu du jour gagné : compté une fois par jour', async () => {
    const base = await fresh()
    await winMinigame(T0.getTime(), base)
    await winMinigame(T0.getTime() + 3600_000, base)
    await winMinigame(T0.getTime() + 86_400_000, base)
    expect((await computeStats(new Date(T0.getTime() + 86_400_000), base)).minigames).toBe(2)
  })
})
