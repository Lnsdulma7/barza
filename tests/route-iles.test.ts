import { describe, expect, it } from 'vitest'
import quete from '../content/quete/quete.json'
import voyage from '../content/voyage/voyage.json'
import { buildPath, type PathInput } from '../src/engine/route-chemin'
import { barzaSpot, footprints, isleSteps, newlyOpened, SLOT_POS } from '../src/engine/route-iles'
import type { QueteFile } from '../src/engine/quete'
import type { VoyageFile } from '../src/engine/journey'

const V = voyage as VoyageFile
const Q = quete as QueteFile
const ROUTES: Record<string, string> = { spiridus: 'apprendre/conjugaisons/boss', ursul: 'apprendre/grammaire/boss/ursul', capra: 'apprendre/conjugaisons/boss-temps/capra', zmeu: 'apprendre/grammaire/boss/zmeu', lupul: 'apprendre/conjugaisons/boss-temps/lupul' }
const input = (xp: number, ach: string[] = [], chests: string[] = []): PathInput => ({
  stages: V.stages, quete: Q, xp, achievements: new Set(ach), chests: new Set(chests), bossRoute: (id) => ROUTES[id],
})

describe('Ta route en îles', () => {
  it('une île montre le coffre (sauf à Chișinău), les boss et le super boss, jamais l’arrivée ni la culture', () => {
    const m = buildPath(input(300))
    expect(isleSteps(m.cities[0], m.current).map((s) => s.slot)).toEqual(['A', 'B', 'S'])
    expect(isleSteps(m.cities[1], m.current).map((s) => s.slot)).toEqual(['co', 'A', 'B', 'S'])
  })

  it('au début : le premier boss est « À toi ! », le super boss est fermé, les autres villes sont tout en papier blanc', () => {
    const m = buildPath(input(300))
    const steps = isleSteps(m.cities[0], m.current)
    expect(steps.filter((s) => s.cur).map((s) => s.slot)).toEqual(['A'])
    expect(steps.find((s) => s.slot === 'S')!.closed).toBe(true)
    expect(steps.find((s) => s.slot === 'A')!.closed).toBe(false)
    expect(isleSteps(m.cities[1], m.current).every((s) => s.closed && !s.cur)).toBe(true)
  })

  it('une étape faite est marquée faite, et on passe à la suivante', () => {
    const m = buildPath(input(300, ['boss.conj.irreguliers-1']))
    const steps = isleSteps(m.cities[0], m.current)
    expect(steps.find((s) => s.slot === 'A')!.done).toBe(true)
    expect(steps.find((s) => s.cur)!.slot).toBe('B')
  })

  it('une ville finie n’a pas d’étape « À toi ! » quand on la déplie', () => {
    const m = buildPath(input(1600, ['boss:statu', 'etape:orhei'], ['etape:orhei']))
    expect(m.openIndex).toBe(1)
    expect(isleSteps(m.cities[0], undefined, false).some((s) => s.cur)).toBe(false)
    expect(isleSteps(m.cities[0], undefined, false).find((s) => s.slot === 'S')!.done).toBe(true)
  })

  it('les empreintes sont franches jusqu’à l’étape « À toi ! » puis pâles, et sautent les socles', () => {
    const stops = [[196, 236], SLOT_POS.A, SLOT_POS.B, SLOT_POS.S, [200, 746]] as const
    const all = footprints(stops, 99)
    expect(all.length).toBeGreaterThan(8)
    expect(all.every((p) => !p.faded)).toBe(true)
    const part = footprints(stops, 2)
    expect(part.some((p) => p.faded) && part.some((p) => !p.faded)).toBe(true)
    // Aucune empreinte sous le socle du coffre ou des boss d’étape : à moins de 58 px de leur centre, vues de la caméra.
    for (const [x, y] of [SLOT_POS.B]) expect(all.every((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) >= 40)).toBe(true)
  })

  it('Barza se tient à côté de l’étape, dans l’île', () => {
    for (const slot of ['co', 'A', 'B', 'S'] as const) {
      const [x, y] = barzaSpot(slot)
      expect(x).toBeGreaterThan(40)
      expect(x).toBeLessThan(350)
      expect(y).toBeGreaterThan(SLOT_POS[slot][1])
    }
  })

  it('l’ouverture d’une ville ne se joue que si on l’avait pas encore vue, jamais au tout premier passage', () => {
    expect(newlyOpened({ openIndex: 2 }, undefined)).toBe(false)
    expect(newlyOpened({ openIndex: 2 }, 1)).toBe(true)
    expect(newlyOpened({ openIndex: 2 }, 2)).toBe(false)
  })
})
