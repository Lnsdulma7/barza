import { describe, expect, it } from 'vitest'
import dataEl from '../content/placement/test-positionnement.el.json'
import { checkPlacementTest, inUiLang, levelsOfTest, normalizePlacementTest, startLevelFromRessenti } from '../src/engine/placement'

const test_ = normalizePlacementTest(dataEl)
const all = test_.blocks.flatMap((b) => b.questions)

describe('test de positionnement elrainien', () => {
  it('est celui que l’app propose pour le elrainien', async () => {
    const { placementOf } = await import('../src/ui/onboarding/placement-data')
    expect((await placementOf('el')).id).toBe('placement.el.v1')
  })
  it('est bien formé', () => expect(checkPlacementTest(test_)).toEqual([]))
  it('couvre A1 à B2 avec 3 questions par niveau et par bloc', () => {
    expect(levelsOfTest(test_)).toEqual(['A1', 'A2', 'B1', 'B2'])
    for (const b of test_.blocks) for (const l of ['A1', 'A2', 'B1', 'B2']) expect(b.questions.filter((q) => q.level === l)).toHaveLength(3)
  })
  it('démarre selon le niveau ressenti, comme pour l’anglais', () => {
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'el'))).toEqual(['A1', 'A2', 'B1', 'B2', 'B2'])
  })
  it('ne trahit pas la réponse dans la phrase', () => {
    for (const q of all) if (!q.ro.includes('____')) expect(q.ro.toLowerCase().includes(q.answer.toLowerCase()), q.id).toBe(false)
  })
})
