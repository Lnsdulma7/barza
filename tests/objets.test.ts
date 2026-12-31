import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { BarzaDB } from '../src/db/db'
import { drink, grantChest, openChest, readInventory, syncChests, useObjet, winBoss } from '../src/db/objets-data'
import { readHearts, loseHeart } from '../src/db/hearts-data'
import { leiBalance } from '../src/db/lei-data'
import { seededRng } from '../src/engine/quiz'
import { indexGrammar } from '../src/engine/grammar'
import { BOSS_QUESTIONS, bossQuestions, GRAM_BOSSES } from '../src/engine/boss'
import {
  addObjet, bossReward, EMPTY_INVENTORY, gradeCap, lanternKeep, lanternStart, NO_OBJETS, OBJET_IDS, protect, rollChest, rollObjet,
} from '../src/engine/objets'

let n = 0
const fresh = async () => {
  const base = new BarzaDB(`objets-test-${n++}`)
  await base.profile.put({ id: 'me', rank: 'B1', journeyStage: 'chisinau', streakDays: 0, freezes: 0, dailyGoal: 40 })
  return base
}
const T0 = new Date(2026, 11, 11, 9)

describe('tirages', () => {
  it('tous les objets sortent, la potion plus souvent que la plume', () => {
    const rng = seededRng(7)
    const c: Record<string, number> = {}
    for (let i = 0; i < 4000; i++) { const k = rollObjet(rng); c[k] = (c[k] ?? 0) + 1 }
    expect(Object.keys(c).sort()).toEqual([...OBJET_IDS].sort())
    expect(c.potion).toBeGreaterThan(c.plume)
  })

  it('coffre : toujours 1 objet, lei de 20 à 60, accessoire environ 1 fois sur 4', () => {
    const rng = seededRng(3)
    let acc = 0
    for (let i = 0; i < 2000; i++) {
      const ch = rollChest(rng, ['acc:chapeau'], true)
      expect(OBJET_IDS).toContain(ch.objet)
      if (ch.lei) { expect(ch.lei).toBeGreaterThanOrEqual(20); expect(ch.lei).toBeLessThanOrEqual(60) }
      if (ch.accessoire) acc++
      expect(ch.accessoire && ch.gel).toBeFalsy()
    }
    expect(acc / 2000).toBeGreaterThan(0.2)
    expect(acc / 2000).toBeLessThan(0.3)
    expect(rollChest(seededRng(1), [], false).accessoire).toBeUndefined()
  })

  it('boss : 1re victoire = coffre + 40 lei ; rejeu = 1 chance sur 3, une fois par jour', () => {
    expect(bossReward(true, '2026-12-11', undefined, seededRng(1))).toMatchObject({ chest: true, lei: 40 })
    expect(bossReward(false, '2026-12-11', '2026-12-11', () => 0)).toEqual({ first: false, chest: false, lei: 0 })
    expect(bossReward(false, '2026-12-11', '2026-12-10', () => 0).objet).toBeDefined()
    expect(bossReward(false, '2026-12-11', undefined, () => 0.5).objet).toBeUndefined()
  })
})

describe('objets pendant un exercice', () => {
  it('bouclier, puis lanterne sur sa question, puis fer à cheval (dépensé)', () => {
    expect(protect({ ...NO_OBJETS, shield: true, ferArmed: true }, 'q1').by).toBe('bouclier')
    expect(protect({ ...NO_OBJETS, lantern: 'q1', ferArmed: true }, 'q1').by).toBe('lanterne')
    const f = protect({ ...NO_OBJETS, lantern: 'q1', ferArmed: true }, 'q2')
    expect(f.by).toBe('fer')
    expect(f.next.ferArmed).toBe(false)
    expect(protect(f.next, 'q3').by).toBeUndefined()
  })

  it('note plafonnée : A avec la lanterne, S avec le fer', () => {
    expect(gradeCap({ usedLantern: true, usedFer: true })).toBe('A')
    expect(gradeCap({ usedLantern: false, usedFer: true })).toBe('S')
    expect(gradeCap({ usedLantern: false, usedFer: false })).toBeUndefined()
  })

  it('lanterne : garde la bonne et une autre ; début de réponse', () => {
    const keep = lanternKeep(['a', 'b', 'c', 'd'], (c) => c === 'c', seededRng(2))
    expect(keep.size).toBe(2)
    expect(keep.has(2)).toBe(true)
    expect(lanternStart('mamei')).toBe('ma')
    expect(lanternStart('părinților')).toBe('pări')
  })
})

describe('boss de grammaire', () => {
  const pack = JSON.parse(readFileSync('content/packs/core.b1.grammaire-1.json', 'utf8'))
  const enPacks = readdirSync('content/packs').filter((n) => n.startsWith('en.core.') || n.startsWith('es.core.') || n.startsWith('de.core.') || n.startsWith('it.core.') || n.startsWith('ru.core.') || n.startsWith('pl.core.') || n.startsWith('uk.core.') || n.startsWith('sw.core.') || n.startsWith('el.core.')).map((n) => JSON.parse(readFileSync(`content/packs/${n}`, 'utf8')))
  const idx = indexGrammar([pack, ...enPacks])
  for (const b of GRAM_BOSSES) {
    it(`${b.name} : jusqu'à 20 questions de ses leçons, sans doublon`, () => {
      for (const l of b.lessons) expect(idx.lessonById.get(l), l).toBeDefined()
      const qs = bossQuestions(b, idx, seededRng(5))
      const allowed = new Set(b.lessons.flatMap((l) => idx.lessonById.get(l)!.exercises))
      // Au moins de quoi faire tomber le boss (10 réponses justes) avec de la marge, au plus le plafond.
      expect(qs.length).toBeGreaterThanOrEqual(Math.min(14, allowed.size))
      expect(qs).toHaveLength(Math.min(BOSS_QUESTIONS, allowed.size))
      expect(new Set(qs.map((q) => q.exerciseId)).size).toBe(qs.length)
      for (const q of qs) expect(allowed.has(q.exerciseId)).toBe(true)
    })
  }
})

describe('inventaire en base', () => {
  it('coffre donné une seule fois, ouvert une seule fois', async () => {
    const base = await fresh()
    expect(await grantChest({ key: 'boss:zmeu', label: 'Coffre de Soroca', origin: 'x' }, T0, base)).toBe(true)
    expect(await grantChest({ key: 'boss:zmeu', label: 'Coffre de Soroca', origin: 'x' }, T0, base)).toBe(false)
    const c = await openChest('boss:zmeu', T0, base, seededRng(9))
    expect(c).toBeDefined()
    const inv = await readInventory(base)
    expect(inv.coffres).toHaveLength(0)
    expect(inv.stock[c!.objet]).toBe(1)
    expect(await openChest('boss:zmeu', T0, base)).toBeUndefined()
    expect(await leiBalance(base)).toBe(c!.lei)
  })

  it('1re victoire : coffre et 40 lei ; rejeu sans coffre', async () => {
    const base = await fresh()
    const r = await winBoss('zmeu', T0, base, () => 0.99)
    expect(r).toMatchObject({ first: true, chest: true, lei: 40, chestKey: 'boss:zmeu' })
    expect((await readInventory(base)).coffres).toHaveLength(1)
    expect(await leiBalance(base)).toBe(40)
    const again = await winBoss('zmeu', T0, base, () => 0)
    expect(again.first).toBe(false)
    expect(again.objet).toBeDefined()
    const third = await winBoss('zmeu', new Date(T0.getTime() + 1000), base, () => 0)
    expect(third.objet).toBeUndefined()
    expect(await leiBalance(base)).toBe(40)
  })

  it('syncChests : étapes atteintes et boss déjà vaincus, une fois', async () => {
    const base = await fresh()
    await base.achievements.bulkPut([{ id: 'etape:orhei', at: T0 }, { id: 'boss.conj.irreguliers-1', at: T0 }])
    expect(await syncChests(T0, base)).toBe(2)
    expect(await syncChests(T0, base)).toBe(0)
    expect((await readInventory(base)).coffres.map((c) => c.key).sort()).toEqual(['boss:spiridus', 'etape:orhei'])
    expect(await leiBalance(base)).toBe(40)
  })

  it('potion seulement avec au moins 1 cœur ; plume à 0', async () => {
    const base = await fresh()
    const p = await base.profile.get('me')
    await base.profile.put({ ...p!, objets: addObjet(addObjet(EMPTY_INVENTORY, 'potion'), 'plume') })
    for (let i = 0; i < 5; i++) await loseHeart(T0.getTime(), base)
    expect(await drink('potion', T0.getTime(), base)).toBeUndefined()
    expect(await drink('plume', T0.getTime(), base)).toBe(5)
    expect(await drink('potion', T0.getTime(), base)).toBe(8)
    expect((await readHearts(T0.getTime(), base)).count).toBe(8)
    expect(await useObjet('lanterne', base)).toBe(false)
  })
})
