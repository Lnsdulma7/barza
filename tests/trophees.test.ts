import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { BarzaDB } from '../src/db/db'
import { feteTrophee, lossTrophee, palier, readTrophees, TROPHEE_BY_ID, TROPHEES, VILLES, winDuelTrophee, winTrophee } from '../src/db/trophees-data'
import { emptyTrophees, objectif, palierOf, prochain, recordLoss, recordWin, retro, SEUILS_BONUS, SEUILS_JEU, type TropheeDef } from '../src/engine/trophees'

const boss: TropheeDef = { id: 'zmeu', nom: 'Zmeul', cat: 'boss', seuils: [1, 3, 5], parfait: true }
const day = (i: number) => `2026-12-${String(i).padStart(2, '0')}`

describe('trophées : règles', () => {
  it('barème A : bronze 1, argent 3, or 5 dont 1 sans faute', () => {
    expect(palierOf(boss, 0, false)).toBe(0)
    expect(palierOf(boss, 1, false)).toBe(1)
    expect(palierOf(boss, 3, false)).toBe(2)
    expect(palierOf(boss, 9, false)).toBe(2)
    expect(palierOf(boss, 5, true)).toBe(3)
    expect(SEUILS_JEU).toEqual([1, 10, 25])
    expect(SEUILS_BONUS).toEqual([1, 7, 20])
  })

  it('une seule victoire comptée par jour, le sans faute s’ajoute quand même', () => {
    let s = emptyTrophees()
    for (let i = 0; i < 10; i++) s = recordWin(s, 'zmeu', day(1), false).state
    expect(s.recs.zmeu.w).toBe(1)
    s = recordWin(s, 'zmeu', day(1), true).state
    expect(s.recs.zmeu).toMatchObject({ w: 1, p: true })
    s = recordWin(s, 'zmeu', day(2), false).state
    expect(s.recs.zmeu).toMatchObject({ w: 2, p: true, first: day(1), last: day(2) })
  })

  it('revanche : une victoire après une défaite, une fois par jour', () => {
    let s = recordLoss(emptyTrophees(), 'lupul')
    const r = recordWin(s, 'lupul', day(3), false)
    expect(r.revanche).toBe(true)
    s = recordWin(recordLoss(r.state, 'lupul'), 'lupul', day(3), false).state
    expect(s.revanche?.n).toBe(1)
    expect(recordWin(s, 'lupul', day(4), false).revanche).toBe(false)
  })

  it('reprise : bronze pour les boss déjà battus, jours de jeux comptés par jeu', () => {
    const s = retro(emptyTrophees(), { zmeu: day(5) }, [day(1), day(2), day(3), day(3)], [day(1)], (d) => (Number(d.slice(-2)) % 2 ? 'vendange' : 'marche'), () => 'hora')
    expect(s.recs.zmeu).toEqual({ w: 1, first: day(5), last: day(5) })
    expect(s.recs.vendange.w).toBe(2)
    expect(s.recs.marche.w).toBe(1)
    expect(s.recs.hora.w).toBe(1)
    expect(retro(s, { capra: day(1) }, [], [], () => '', () => '')).toBe(s)
  })

  it('prochain palier : manque le sans faute, ou le nombre de victoires', () => {
    expect(prochain(boss, 2, false)).toMatchObject({ palier: 2, seuil: 3, manqueParfait: false })
    expect(prochain(boss, 6, false)).toMatchObject({ palier: 3, manqueParfait: true })
    expect(prochain(boss, 5, true)).toBeUndefined()
    const o = objectif([{ def: boss, n: 2, parfait: false }, { def: { ...boss, id: 'capra' }, n: 0, parfait: false }])
    expect(o?.def.id).toBe('zmeu')
  })
})

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`trophees-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}
const at = (d: number) => new Date(2026, 11, d, 10)

describe('trophées en base', () => {
  it('30 trophées + 6 spéciaux, ids uniques', () => {
    expect(TROPHEES.filter((t) => t.cat !== 'spe')).toHaveLength(30)
    expect(TROPHEES.filter((t) => t.cat === 'spe')).toHaveLength(6)
    expect(new Set(TROPHEES.map((t) => t.id)).size).toBe(TROPHEES.length)
    expect(VILLES).toHaveLength(8)
  })

  it('reprise depuis les achievements, une seule fois', async () => {
    const base = await fresh()
    await base.achievements.bulkPut([{ id: 'boss:zmeu', at: at(2) }, { id: 'boss.conj.irreguliers-1', at: at(3) }, { id: 'jeu:2026-12-04', at: at(4) }, { id: 'bonus:2026-12-05', at: at(5) }])
    const s = await readTrophees(base)
    expect(s.v).toBe(1)
    expect(s.recs.zmeu.w).toBe(1)
    expect(s.recs.spiridus.w).toBe(1)
    expect(Object.values(s.recs).reduce((a, r) => a + r.w, 0)).toBe(4)
  })

  it('montées de palier : nouveau trophée puis argent, une victoire par jour', async () => {
    const base = await fresh()
    expect((await winTrophee('capra', false, at(1), base)).map((u) => [u.def.id, u.apres])).toEqual([['capra', 1]])
    expect(await winTrophee('capra', false, at(1), base)).toEqual([])
    expect(await winTrophee('capra', false, at(2), base)).toEqual([])
    const up = await winTrophee('capra', false, at(3), base)
    expect(up[0]).toMatchObject({ avant: 1, apres: 2, n: 3 })
    expect(await winTrophee('inconnu', true, at(3), base)).toEqual([])
  })

  it('duel parfait, revanche et fêtes', async () => {
    const base = await fresh()
    const up = await winDuelTrophee('baci', 0, at(1), base)
    expect(up.map((u) => u.def.id)).toEqual(['baci', 'duelp'])
    await lossTrophee('lupul', base)
    expect((await winTrophee('lupul', false, at(2), base)).map((u) => u.def.id)).toContain('revanche')
    for (const f of ['martisor', 'paste', 'craciun']) await feteTrophee(f, '2026', base)
    const s = await readTrophees(base)
    expect(palier(TROPHEE_BY_ID.get('fetes')!, s)).toBe(1)
  })

  it('le nid retrouvé : pièce unique en or au super boss d’Ungheni', async () => {
    const base = await fresh()
    const last = VILLES[VILLES.length - 1].superBoss.id
    const up = await winTrophee(last, false, at(1), base)
    expect(up.find((u) => u.def.id === 'nid')?.apres).toBe(3)
  })
})
