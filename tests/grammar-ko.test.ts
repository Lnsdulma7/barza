import { describe, expect, it } from 'vitest'
import type { Pack } from '../src/engine/content-types'
import { gradeGram, GRAM_THEMES, indexGrammar, themeOfLesson, toQuestion } from '../src/engine/grammar'
import { seededRng } from '../src/engine/quiz'

const packs = Object.values(import.meta.glob('../content/packs/ko.core.*.munbeop.json', { eager: true, import: 'default' })) as Pack[]
const idx = indexGrammar(packs)
const KO_THEME_IDS = ['kobase', 'koformes', 'koliens', 'koregistres']

describe('leçons de koponais', () => {
  it('couvrent les quatre thèmes, tous connus de l’app', () => {
    expect(idx.lessons).toHaveLength(57)
    expect(new Set(idx.lessons.map((l) => themeOfLesson(l.id)))).toEqual(new Set(KO_THEME_IDS))
    for (const id of KO_THEME_IDS) expect(GRAM_THEMES.some((t) => t.id === id)).toBe(true)
  })

  it('vont de A1 à B2', () => {
    expect(new Set(idx.lessons.map((l) => l.level))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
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

  it('les exercices à choix ont une seule bonne réponse, sans doublon', () => {
    for (const ex of idx.exercises.values()) {
      if (!ex.options) continue
      expect(new Set(ex.options).size, ex.id).toBe(ex.options.length)
      expect(ex.options.filter((o) => o.toLowerCase() === ex.accept['1'][0].toLowerCase()), ex.id).toHaveLength(1)
    }
  })

  it('sont rangées du niveau le plus bas au plus haut', () => {
    const niveaux = idx.lessons.map((l) => l.level)
    expect(niveaux).toEqual([...niveaux].sort())
  })

  it('restent masquées : le koponais n’est pas dans les langues à apprendre', async () => {
    const { LEARN_LANGS } = await import('../src/engine/langs')
    expect(LEARN_LANGS.map((l) => l.code)).not.toContain('ko')
  })
})
