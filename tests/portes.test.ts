import { describe, expect, it } from 'vitest'
import { CORE_TENSES, nextLessonStep, solidVerbs, tenseProgress } from '../src/engine/portes'
import { conjSkillId } from '../src/engine/conj'
import type { VerbItem } from '../src/engine/content-types'
import { newSkill, reviewSkill, Rating, type Skill } from '../src/engine/skills'

const verb = (id: string, tenses: string[] = ['prezent']): VerbItem => ({ id, type: 'verb', inf: id, fr: id, level: 'B1', tags: [], forms: Object.fromEntries(tenses.map((t) => [t, ['a', 'b', 'c', 'd', 'e', 'f']])) } as unknown as VerbItem)

function mastered(verbId: string, tense: 'prezent' | 'perfectCompus'): Skill {
  const s = reviewSkill(newSkill('conj', verbId, new Date(2026, 0, 1), tense), Rating.Easy, new Date(2026, 0, 1))
  return { ...s, stability: 40 }
}

describe('portes d\u2019Apprendre', () => {
  it('choisit la prochaine étape de la leçon', () => {
    expect(nextLessonStep('nouvelle')).toBe('lecon')
    expect(nextLessonStep('encours')).toBe('exercices')
    expect(nextLessonStep('arevoir')).toBe('rappel')
    expect(nextLessonStep('acquise')).toBe('exercices')
  })

  it('compte les verbes solides au présent', () => {
    const verbs = [verb('a'), verb('b')]
    const skills = new Map([[conjSkillId('a', 'prezent'), mastered('a', 'prezent')]])
    expect(solidVerbs(verbs, skills)).toBe(1)
    expect(solidVerbs(verbs, new Map())).toBe(0)
  })

  it('compte les verbes maîtrisés par temps, sans compter ceux qui n\u2019ont pas le temps', () => {
    const verbs = [verb('a', ['prezent', 'perfectCompus']), verb('b', ['prezent'])]
    const skills = new Map([[conjSkillId('a', 'perfectCompus'), mastered('a', 'perfectCompus')]])
    expect(tenseProgress(verbs, skills, 'perfectCompus')).toEqual({ done: 1, total: 1 })
    expect(tenseProgress(verbs, skills, 'prezent')).toEqual({ done: 0, total: 2 })
  })

  it('garde les 7 temps de base', () => {
    expect(CORE_TENSES).toHaveLength(7)
    expect(CORE_TENSES[0]).toBe('prezent')
  })
})
