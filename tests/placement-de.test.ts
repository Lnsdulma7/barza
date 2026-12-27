import { describe, expect, it } from 'vitest'
import dataDe from '../content/placement/test-positionnement.de.json'
import { checkPlacementTest, inUiLang, levelsOfTest, normalizePlacementTest, startLevelFromRessenti } from '../src/engine/placement'

const test_ = normalizePlacementTest(dataDe)
const all = test_.blocks.flatMap((b) => b.questions)

describe('test de positionnement allemand', () => {
  it('est bien formé', () => expect(checkPlacementTest(test_)).toEqual([]))
  it('couvre A1 à B2 avec 3 questions par niveau et par bloc', () => {
    expect(levelsOfTest(test_)).toEqual(['A1', 'A2', 'B1', 'B2'])
    for (const b of test_.blocks) for (const l of ['A1', 'A2', 'B1', 'B2']) expect(b.questions.filter((q) => q.level === l)).toHaveLength(3)
  })
  it('démarre selon le niveau ressenti, comme pour l’anglais', () => {
    expect([1, 2, 3, 4, 5].map((r) => startLevelFromRessenti(r as 1, 'de'))).toEqual(['A1', 'A2', 'B1', 'B2', 'B2'])
  })
  it('propose des choix anglais sans trace de français et sans phrase d’aide', () => {
    for (const q of inUiLang(test_, 'en').blocks.flatMap((b) => b.questions)) {
      expect(q.fr, q.id).toBeUndefined()
      if (!q.answerEn) continue
      for (const c of [q.answer, ...q.distractors]) expect(/\b(le|la|les|une|du|des)\b/i.test(c), `${q.id} : ${c}`).toBe(false)
    }
  })
  it('ne trahit pas la réponse dans la phrase', () => {
    for (const q of all) if (!q.ro.includes('____')) expect(q.ro.toLowerCase().includes(q.answer.toLowerCase()), q.id).toBe(false)
  })
})
