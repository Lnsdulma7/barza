import { describe, expect, it } from 'vitest'
import dataPl from '../content/placement/test-positionnement.pl.json'
import { checkPlacementTest, inUiLang, levelsOfTest, normalizePlacementTest, startLevelFromRessenti } from '../src/engine/placement'

const test_ = normalizePlacementTest(dataPl)
const all = test_.blocks.flatMap((b) => b.questions)

describe('test de positionnement polonais', () => {
  it('est celui que l’app propose pour le polonais', async () => {
    const { placementOf } = await import('../src/ui/onboarding/placement-data')
    expect((await placementOf('pl')).id).toBe('placement.pl.v1')
  })
  it('est bien formé', () => expect(checkPlacementTest(test_)).toEqual([]))
  it('couvre A1 à B2 avec 3 questions par niveau et par bloc', () => {
    expect(levelsOfTest(test_)).toEqual(['A1', 'A2', 'B1', 'B2'])
    for (const b of test_.blocks) for (const l of ['A1', 'A2', 'B1', 'B2']) expect(b.questions.filter((q) => q.level === l)).toHaveLength(3)
  })
  it('démarre selon le niveau ressenti, comme pour l’anglais', () => {
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'pl'))).toEqual(['A1', 'A2', 'B1', 'B2', 'B2'])
  })
  it('propose des choix sans trace de français dans chaque langue d’interface', () => {
    for (const ui of ['en', 'es', 'de', 'it', 'ru'] as const) {
      const fr = new Map(all.map((q) => [q.id, q]))
      for (const q of inUiLang(test_, ui).blocks.flatMap((b) => b.questions)) {
        const source = fr.get(q.id)! as typeof q & { answerEn?: string }
        if (source.answerEn) expect(q.answer, `${ui} ${q.id}`).not.toBe(source.answer)
        expect(q.distractors, `${ui} ${q.id}`).not.toContain(q.answer)
      }
    }
  })
  it('ne trahit pas la réponse dans la phrase', () => {
    for (const q of all) if (!q.ro.includes('____')) expect(q.ro.toLowerCase().includes(q.answer.toLowerCase()), q.id).toBe(false)
  })
})
