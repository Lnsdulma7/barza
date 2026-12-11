import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import placement from '../content/placement/test-positionnement.json'
import type { ExerciseItem, Pack } from '../src/engine/content-types'
import type { CardItem } from '../src/engine/packs'
import { shuffledChoices, type PlacementTest } from '../src/engine/placement'
import { buildQuestion, seededRng, shuffle } from '../src/engine/quiz'
import { toQuestion } from '../src/engine/grammar'
import { choiceExercisesOf, choiceQuestion } from '../src/engine/conj'

/**
 * Position de la bonne réponse dans les QCM : chaque case doit sortir à peu près aussi souvent.
 * Sur N tirages à k choix, on tolère ±4 points autour de 1/k (très au-delà du bruit pour N = 4000).
 */
const N = 4000
const TOL = 0.04

function expectUniform(positions: number[], k: number) {
  const counts = Array<number>(k).fill(0)
  for (const p of positions) {
    expect(p).toBeGreaterThanOrEqual(0)
    counts[p]++
  }
  for (const c of counts) expect(Math.abs(c / positions.length - 1 / k)).toBeLessThan(TOL)
}

const load = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as Pack

describe('mélange de Fisher-Yates', () => {
  it('chaque élément atterrit partout avec la même fréquence', () => {
    const rng = seededRng(1)
    for (let target = 0; target < 4; target++) {
      const pos: number[] = []
      for (let i = 0; i < N; i++) pos.push(shuffle([0, 1, 2, 3], rng).indexOf(target))
      expectUniform(pos, 4)
    }
  })
})

describe('test de positionnement : la bonne réponse n\'est pas toujours au même endroit', () => {
  const test = placement as unknown as PlacementTest
  for (const block of test.blocks) {
    it(`bloc ${block.id}`, () => {
      const rng = seededRng(42)
      const pos: number[] = []
      for (let i = 0; i < N; i++) {
        const q = block.questions[i % block.questions.length]
        pos.push(shuffledChoices(q, rng).indexOf(q.answer))
      }
      expectUniform(pos, 4)
    })
  }
  it('le mélange par défaut (Math.random) est aussi uniforme', () => {
    const q = test.blocks[3].questions[0]
    const pos: number[] = []
    for (let i = 0; i < N; i++) pos.push(shuffledChoices(q).indexOf(q.answer))
    expectUniform(pos, 4)
  })
})

describe('quiz : QCM dans les deux sens', () => {
  const items = load('content/packs/core.b1.famille-quotidien.json').items as CardItem[]
  for (const kind of ['qcm-ro-fr', 'qcm-fr-ro'] as const) {
    it(kind, () => {
      const rng = seededRng(7)
      const pos: number[] = []
      for (let i = 0; i < N; i++) {
        const q = buildQuestion(items[i % items.length], kind, items, rng, 'k')
        if (q.choices?.length === 4) pos.push(q.answerIndex!)
      }
      expect(pos.length).toBeGreaterThan(N / 2)
      expectUniform(pos, 4)
    })
  }
})

describe('grammaire : exercices à choix', () => {
  it('position de la bonne réponse uniforme, par nombre de choix', () => {
    const exs = load('content/packs/core.b1.grammaire-1.json').items.filter(
      (it): it is ExerciseItem => it.type === 'exercise' && !!(it as ExerciseItem).options?.length,
    )
    expect(exs.length).toBeGreaterThan(0)
    const rng = seededRng(3)
    const byK = new Map<number, number[]>()
    for (let i = 0; i < N * 2; i++) {
      const q = toQuestion(exs[i % exs.length], rng)
      if (!q?.choices) continue
      const k = q.choices.length
      byK.set(k, [...(byK.get(k) ?? []), q.choices.indexOf(q.answer)])
    }
    for (const [k, pos] of byK) if (pos.length >= 1000) expectUniform(pos, k)
  })
})

describe('conjugaisons : choix du temps en contexte', () => {
  it('position de la bonne réponse uniforme, par nombre de choix', () => {
    const exs = choiceExercisesOf([load('content/packs/core.b1.conjugaisons-1.json')])
    expect(exs.length).toBeGreaterThan(0)
    const rng = seededRng(5)
    const byK = new Map<number, number[]>()
    for (let i = 0; i < N * 2; i++) {
      const q = choiceQuestion(exs[i % exs.length], rng)
      const k = q.options.length
      byK.set(k, [...(byK.get(k) ?? []), q.answerIndex])
    }
    for (const [k, pos] of byK) if (pos.length >= 1000) expectUniform(pos, k)
  })
})

describe('histoires : questions de compréhension', () => {
  it('position de la bonne réponse uniforme (4 choix)', async () => {
    const { prepareQuestions } = await import('../src/engine/histoires')
    const file = JSON.parse(readFileSync('content/histoires/histoires-b1-1.json', 'utf8'))
    const rng = seededRng(11)
    const pos: number[] = []
    for (let i = 0; pos.length < N; i++) for (const q of prepareQuestions(file.stories[i % file.stories.length], rng)) pos.push(q.answer)
    expectUniform(pos, 4)
  })
})
