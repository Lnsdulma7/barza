import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { gradeGram, GRAM_THEMES, indexGrammar, themeOfLesson, toQuestion } from '../src/engine/grammar'
import { seededRng } from '../src/engine/quiz'

const packs = Object.values(import.meta.glob('../content/packs/uk.core.*.json', { eager: true, import: 'default' })) as Pack[]
const idx = indexGrammar(packs)
const UK_THEME_IDS = ['ukbase', 'ukcas', 'uktemps', 'ukmode', 'ukstructures']

describe('leçons d’ukrainien', () => {
  it('couvrent les cinq thèmes, tous connus de l’app', () => {
    expect(idx.lessons).toHaveLength(55)
    expect(new Set(idx.lessons.map((l) => themeOfLesson(l.id)))).toEqual(new Set(UK_THEME_IDS))
    for (const id of UK_THEME_IDS) expect(GRAM_THEMES.some((t) => t.id === id)).toBe(true)
  })

  it('ont au moins six exercices qui donnent une question valide', () => {
    for (const lesson of idx.lessons) {
      expect(lesson.exercises.length, lesson.id).toBeGreaterThanOrEqual(6)
      for (const id of lesson.exercises) {
        const q = toQuestion(idx.exercises.get(id)!, seededRng(1))!
        expect(gradeGram(q, q.answer), id).toBe('juste')
      }
    }
  })
})

describe('texte lu à voix haute', () => {
  const cloze = (prompt: string) => toQuestion({ type: 'exercise', id: 'ex.uk.test', kind: 'cloze', prompt, accept: { '1': ['часу'] } } as never, seededRng(1))!

  it('ne lit pas l’indice final entre parenthèses', () => {
    expect(cloze('Я не маю {{часу}}. (час)').speak).toBe('Я не маю часу.')
  })
  it('garde une parenthèse qui fait partie de la phrase', () => {
    expect(cloze('Я не маю {{часу}} (на жаль).').speak).toBe('Я не маю часу (на жаль).')
  })
})
