import { describe, expect, it } from 'vitest'
import dataRo from '../content/placement/test-positionnement.json'
import { checkPlacementTest, inUiLang, normalizePlacementTest } from '../src/engine/placement'

const test_ = normalizePlacementTest(dataRo)
const all = test_.blocks.flatMap((b) => b.questions)

describe('test de niveau roumain dans la langue de l’interface', () => {
  it('passe les contrôles de structure, dont les choix de chaque langue', () => {
    expect(checkPlacementTest(test_)).toEqual([])
  })

  for (const [lang, cap] of [['es', 'Es'], ['de', 'De'], ['it', 'It'], ['ru', 'Ru'], ['pl', 'Pl']] as const) {
    it(`prend les choix ${lang} : 1 bonne réponse et 3 distracteurs distincts par question`, () => {
      const t = inUiLang(test_, lang)
      for (const q of t.blocks.flatMap((b) => b.questions)) {
        const own = all.find((x) => x.id === q.id) as unknown as Record<string, string | string[]>
        expect(q.answer, q.id).toBe(own[`answer${cap}`])
        expect(q.distractors, q.id).toEqual(own[`distractors${cap}`])
        expect(new Set([q.answer, ...q.distractors]).size, q.id).toBe(4)
      }
    })
  }

  it('retombe sur l’anglais quand une langue n’a pas ses choix, et le français reste intact', () => {
    const sans = JSON.parse(JSON.stringify(dataRo))
    for (const b of sans.blocks) for (const q of b.questions) { delete q.answerEs; delete q.distractorsEs }
    const t = inUiLang(normalizePlacementTest(sans), 'es')
    for (const q of t.blocks.flatMap((b) => b.questions)) expect(q.answer).toBe(all.find((x) => x.id === q.id)?.answerEn)
    expect(inUiLang(test_, 'fr')).toBe(test_)
  })

  for (const lang of ['ro']) {
    it(`montre l’anglais, jamais le français, à une interface sans choix rédigés (${lang})`, () => {
      for (const q of inUiLang(test_, lang).blocks.flatMap((b) => b.questions)) {
        const own = all.find((x) => x.id === q.id)
        expect(q.answer, q.id).toBe(own?.answerEn ?? own?.answer)
        expect(q.distractors, q.id).toEqual(own?.distractorsEn ?? own?.distractors)
        expect(q.fr, q.id).toBe(own?.en)
      }
    })
  }
})
