import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import voyage from '../content/voyage/voyage.json'
import { allyStage, journeyProgress, metAllies, stageIndex, validateVoyage, type VoyageFile } from '../src/engine/journey'
import { canDoNeeded, currentPalierIndex, nextPalier, palierLabel, PALIERS, type CanDoCounts } from '../src/engine/rank'
import { BarzaDB } from '../src/db/db'
import { acknowledgeReward, loadJourneyContext, STAGES } from '../src/db/journey-data'
import { CANDO_GOALS } from '../src/db/progress-data'

const V = voyage as VoyageFile
const counts = (b1: number, b2 = 0, c1 = 0): CanDoCounts => ({
  B1: { done: b1, total: 24 }, B2: { done: b2, total: 28 }, C1: { done: c1, total: 26 },
})

describe('voyage', () => {
  it('le fichier du voyage est valide (seuils, alliés, diacritiques, ponctuation roumaine)', () => {
    expect(validateVoyage(V)).toEqual([])
    expect(V.stages.map((s) => s.name)).toEqual(['Chișinău', 'Orhei', 'Soroca', 'Bălți', 'Cahul', 'Saharna', 'Cricova', 'Ungheni'])
    expect(V.stages.map((s) => s.xp)).toEqual([0, 1500, 4000, 8000, 13000, 19000, 26000, 34000])
  })

  it('repère les erreurs de contenu', () => {
    const bad = structuredClone(V)
    bad.stages[2].xp = 1000
    bad.stages[1].greeting.ro = 'Mănâncă, puiule !'
    bad.allies[0].lines[0].ro = 'Aşa'
    expect(validateVoyage(bad)).toHaveLength(3)
  })

  it('étape atteinte et reste avant la suivante (maquette : 2 740 XP = Orhei, 1 260 avant Soroca)', () => {
    expect(stageIndex(V.stages, 0)).toBe(0)
    expect(stageIndex(V.stages, 1499)).toBe(0)
    expect(stageIndex(V.stages, 1500)).toBe(1)
    const j = journeyProgress(V.stages, 2740)
    expect(j.stage.id).toBe('orhei')
    expect(j.next?.id).toBe('soroca')
    expect(j.toNext).toBe(1260)
    expect(Math.round(j.ratio * 100)).toBe(50)
    const end = journeyProgress(V.stages, 99999)
    expect(end).toMatchObject({ index: 7, toNext: 0, ratio: 1 })
  })

  it('alliés rencontrés au fil des étapes', () => {
    expect(metAllies(V.stages, 0)).toEqual(['andrei', 'lilia', 'nicu'])
    expect(metAllies(V.stages, 3)).toEqual(['andrei', 'lilia', 'nicu', 'bunica', 'cumatra', 'nanas'])
    expect(allyStage(V.stages, 'cumatra')).toBe(2)
  })
})

describe('rangs à paliers', () => {
  it('B1 : 24 « je peux », paliers à 8 et 16 (maquette S5)', () => {
    expect(CANDO_GOALS.filter((g) => g.level === 'B1')).toHaveLength(24)
    expect(canDoNeeded(PALIERS[1], counts(0))).toBe(8)
    expect(canDoNeeded(PALIERS[2], counts(0))).toBe(16)
    expect(canDoNeeded(PALIERS[3], counts(0))).toBe(24)
  })

  it('il faut les deux conditions : « je peux » ET XP', () => {
    expect(currentPalierIndex(10000, counts(7))).toBe(0)
    expect(currentPalierIndex(2999, counts(24))).toBe(0)
    expect(currentPalierIndex(3120, counts(9))).toBe(1)
    expect(palierLabel(PALIERS[currentPalierIndex(3120, counts(9))])).toBe('B1 · palier 2')
    expect(currentPalierIndex(15000, counts(24, 0))).toBe(3)
    expect(currentPalierIndex(15000, counts(24, 27))).toBe(3)
  })

  it('ne descend jamais sous le meilleur palier obtenu', () => {
    expect(currentPalierIndex(3120, counts(5), 1)).toBe(1)
  })

  it('prochain palier : avancée sur chaque condition (maquette : 9/16, 3 120/8 000)', () => {
    const n = nextPalier(1, 3120, counts(9))!
    expect(n.palier.id).toBe('B1-3')
    expect(n.canDo).toEqual({ level: 'B1', done: 9, needed: 16 })
    expect(n.xp).toEqual({ have: 3120, needed: 8000 })
    expect(Math.round(n.ratio * 100)).toBe(39)
    expect(nextPalier(PALIERS.length - 1, 1e6, counts(24, 28, 26))).toBeUndefined()
  })
})

let n = 0
const fresh = () => new BarzaDB(`journey-test-${n++}`)
const day = (d: number, h = 9) => new Date(2026, 11, d, h)

async function seed(base: BarzaDB, xp: number, b1 = 0) {
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  await base.xpLog.add({ at: day(5), amount: xp, reason: 'jour', day: '2026-12-05', rules: 1 })
  const ids = CANDO_GOALS.filter((g) => g.level === 'B1').slice(0, b1).map((g) => g.id)
  await base.canDo.bulkPut(ids.map((id) => ({ id, at: day(5), by: 'moi' as const })))
}

describe('récompenses en base', () => {
  it('rien à fêter à Chișinău, au premier palier', async () => {
    const base = fresh()
    await seed(base, 500)
    const ctx = await loadJourneyContext(day(9), base)
    expect(ctx.journey.index).toBe(0)
    expect(ctx.palierIndex).toBe(0)
    expect(ctx.pending).toBeUndefined()
    expect(ctx.met).toEqual(['andrei', 'lilia', 'nicu'])
  })

  it('première ouverture : une seule fête pour la plus haute étape, puis le palier ; sac porté', async () => {
    const base = fresh()
    await seed(base, 4200, 9)
    await base.achievements.bulkPut([{ id: 'boss:statu', at: day(9) }, { id: 'boss:muma', at: day(9) }])
    let ctx = await loadJourneyContext(day(9), base)
    expect(ctx.pendingEtape).toMatchObject({ kind: 'etape', index: 2 })
    await acknowledgeReward(ctx.pendingEtape!, day(9), base)
    expect((await base.achievements.toArray()).map((a) => a.id).filter((id) => id.startsWith('etape:')).sort()).toEqual(['etape:orhei', 'etape:soroca'])
    expect(await base.profile.get('me')).toMatchObject({ journeyStage: 'soroca', accessory: 'sac' })
    ctx = await loadJourneyContext(day(9), base)
    expect(ctx.pending).toMatchObject({ kind: 'palier', index: 1 })
    await acknowledgeReward(ctx.pending!, day(9), base)
    ctx = await loadJourneyContext(day(9), base)
    expect(ctx.pending).toBeUndefined()
    expect(ctx.palier.id).toBe('B1-2')
    expect((await base.profile.get('me'))?.rank).toBe('B1-2')
  })

  it('sans le super boss de la ville précédente, la fête d’étape attend', async () => {
    const base = fresh()
    await seed(base, 4200, 9)
    let ctx = await loadJourneyContext(day(9), base)
    expect(ctx.pendingEtape).toBeUndefined()
    expect(ctx.met).toEqual(['andrei', 'lilia', 'nicu'])
    await base.achievements.put({ id: 'boss:statu', at: day(9) })
    ctx = await loadJourneyContext(day(9), base)
    expect(ctx.pendingEtape).toMatchObject({ kind: 'etape', index: 1 })
  })

  it('garde l’accessoire déjà choisi', async () => {
    const base = fresh()
    await seed(base, 1600)
    await base.achievements.put({ id: 'boss:statu', at: day(9) })
    await base.profile.update('me', { accessory: 'martisor' })
    const ctx = await loadJourneyContext(day(9), base)
    await acknowledgeReward(ctx.pendingEtape!, day(9), base)
    expect((await base.profile.get('me'))?.accessory).toBe('martisor')
  })

  it('un palier obtenu reste acquis si un « je peux » est décoché', async () => {
    const base = fresh()
    await seed(base, 3500, 8)
    await acknowledgeReward({ kind: 'palier', index: 1, palier: PALIERS[1] }, day(9), base)
    const first = CANDO_GOALS.find((g) => g.level === 'B1')!.id
    await base.canDo.put({ id: first, at: day(9), by: 'moi', off: true })
    const ctx = await loadJourneyContext(day(9), base)
    expect(ctx.counts.B1.done).toBe(7)
    expect(ctx.palierIndex).toBe(1)
    expect(STAGES[ctx.journey.index].id).toBe('orhei')
  })
})
