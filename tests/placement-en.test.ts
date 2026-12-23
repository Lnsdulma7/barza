import { describe, expect, it } from 'vitest'
import dataEn from '../content/placement/test-positionnement.en.json'
import {
  checkPlacementTest,
  levelsOfTest,
  niveauxParBloc,
  normalizePlacementTest,
  placementContinuation,
  placementCore,
  scorePlacement,
  shouldContinuePlacement,
  startLevelFromRessenti,
  type Outcome,
  type PlacementTest,
} from '../src/engine/placement'

const test_: PlacementTest = normalizePlacementTest(dataEn)
const all = test_.blocks.flatMap((b) => b.questions)

/** Réponses : juste pour les n premières questions de chaque niveau listé, faux ailleurs. */
function answersFor(okByLevel: Record<string, number>): Record<string, Outcome> {
  const seen: Record<string, number> = {}
  const out: Record<string, Outcome> = {}
  for (const q of all) {
    seen[q.level] = (seen[q.level] ?? 0) + 1
    out[q.id] = seen[q.level] <= (okByLevel[q.level] ?? 0) ? 'juste' : 'faux'
  }
  return out
}

describe('test de positionnement anglais', () => {
  it('a 3 blocs de 12 questions, de A1 à B2, sans problème de structure', () => {
    expect(test_.blocks).toHaveLength(3)
    for (const b of test_.blocks) expect(b.questions).toHaveLength(12)
    expect(levelsOfTest(test_)).toEqual(['A1', 'A2', 'B1', 'B2'])
    expect(checkPlacementTest(test_)).toEqual([])
  })
  it('ne trahit jamais la réponse dans la phrase ou sa traduction', () => {
    for (const q of all) {
      const shown = `${q.ro} ${q.fr ?? ''}`.toLowerCase()
      if (q.ro.includes('____')) continue
      expect(shown.includes(q.answer.toLowerCase()), q.id).toBe(false)
    }
  })
  it('le cœur pose une question par niveau et par bloc (12 questions)', () => {
    const core = placementCore(test_, 'A1')
    expect(core.blocks.reduce((n, b) => n + b.questions.length, 0)).toBe(12)
    expect(placementContinuation(test_, core).blocks.reduce((n, b) => n + b.questions.length, 0)).toBe(24)
  })
  it('un niveau de départ absent du test retombe sur le plus bas', () => {
    const core = placementCore(test_, 'C1')
    expect(core.blocks[0].questions[0].level).toBe('A1')
  })
  it('mappe le niveau ressenti vers A1-B2 pour l’anglais, B1-C1 pour le roumain', () => {
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'en'))).toEqual(['A1', 'A2', 'B1', 'B2', 'B2'])
    expect([1, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1))).toEqual(['B1', 'B1', 'B2', 'C1'])
  })
})

describe('niveau estimé en anglais', () => {
  it('tout faux : A1 palier 1', () => {
    const r = scorePlacement(test_, answersFor({}))
    expect(r.level).toBe('A1')
    expect(r.tier).toBe(1)
  })
  it('A1 maîtrisé seulement : A1 palier 2', () => {
    const r = scorePlacement(test_, answersFor({ A1: 9 }))
    expect(r.level).toBe('A1')
    expect(r.tier).toBe(2)
  })
  it('A1 et A2 maîtrisés : A2', () => {
    const r = scorePlacement(test_, answersFor({ A1: 9, A2: 9 }))
    expect(r.level).toBe('A2')
  })
  it('tout juste jusqu’au B1 : B1 ; tout juste : B2 sans palier', () => {
    expect(scorePlacement(test_, answersFor({ A1: 9, A2: 9, B1: 9 })).level).toBe('B1')
    const top = scorePlacement(test_, answersFor({ A1: 9, A2: 9, B1: 9, B2: 9 }))
    expect(top.level).toBe('B2')
    expect(top.tier).toBeUndefined()
  })
  it('un niveau haut réussi sans les bases ne compte pas', () => {
    expect(scorePlacement(test_, answersFor({ B2: 9 })).level).toBe('A1')
  })
  it('niveau par bloc : A1 au plancher, jamais en dessous', () => {
    const blocs = niveauxParBloc(test_, answersFor({}))
    expect(blocs.map((b) => b.level)).toEqual(['A1', 'A1', 'A1'])
  })
  it('continue après le cœur sur un profil au-dessus du plancher, pas sur un débutant', () => {
    const core = placementCore(test_, 'A1')
    const ok = (levels: string[]) => Object.fromEntries(core.blocks.flatMap((b) => b.questions).map((q) => [q.id, levels.includes(q.level) ? 'juste' : 'faux'])) as Record<string, Outcome>
    expect(shouldContinuePlacement(scorePlacement(core, ok([])), 'A1')).toBe(false)
    expect(shouldContinuePlacement(scorePlacement(core, ok(['A1', 'A2'])), 'A1')).toBe(true)
  })
})
