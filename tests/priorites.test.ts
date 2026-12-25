import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import scenes1 from '../content/scenes/scenes-1.json'
import { buildJourExercises, type JourEx, type ScenesFile } from '../src/engine/jour'
import type { CardItem } from '../src/engine/packs'
import { seededRng } from '../src/engine/quiz'
import { actives, candidateCount, focusBudget, mixExercises, ruleSlots, PRIORITES } from '../src/engine/priorites'

const ex = (kind: JourEx['kind'], n: number): JourEx => ({ kind, key: `${kind}~${n}`, itemId: `voc.${n % 5}` }) as JourEx
const candidates = ['ecoute', 'dictee', 'paires', 'trous', 'taper', 'ordre', 'qcm-prod'].flatMap((k) =>
  Array.from({ length: k === 'paires' ? 1 : 6 }, (_, i) => ex(k as JourEx['kind'], i)),
)
const rules = Array.from({ length: 9 }, (_, i) => ({ ...ex('regle', i), itemId: `ex.${i}` }) as JourEx)
const count = (list: JourEx[], ...kinds: string[]) => list.filter((e) => kinds.includes(e.kind)).length

describe('priorités de la session du jour', () => {
  it('ne change rien sans priorité, et ignore l’oral (formule payante)', () => {
    expect(actives(undefined)).toEqual([])
    expect(actives(['oral'])).toEqual([])
    expect(focusBudget({ fresh: 4, compr: 1, exercises: 6 }, ['oral'])).toEqual({ fresh: 4, compr: 1, exercises: 6 })
  })
  it('donne les deux tiers à l’écoute', () => {
    const out = mixExercises(candidates, [], 9, ['ecoute'], true)
    expect(out).toHaveLength(9)
    expect(count(out, 'ecoute', 'dictee')).toBe(6)
  })
  it('écarte l’écoute en mode sans son', () => {
    expect(count(mixExercises(candidates, [], 9, ['ecoute'], false), 'ecoute', 'dictee')).toBe(0)
  })
  it('donne les deux tiers à la grammaire seule', () => {
    const slots = ruleSlots(9, ['gram'])
    expect(slots).toEqual({ gram: 6, conj: 0 })
    const out = mixExercises(candidates, rules.slice(0, slots.gram), 9, ['gram'], true)
    expect(out).toHaveLength(9)
    expect(count(out, 'regle')).toBe(6)
  })
  it('partage entre règles et mots, sans dépasser le budget', () => {
    const slots = ruleSlots(9, [...PRIORITES])
    expect(slots.gram).toBeGreaterThan(0)
    expect(slots.conj).toBeGreaterThan(0)
    const out = mixExercises(candidates, rules.slice(0, slots.gram + slots.conj), 9, [...PRIORITES], true)
    expect(out).toHaveLength(9)
    expect(count(out, 'paires')).toBeLessThanOrEqual(1)
  })
  it('garde tous les exercices de mots quand il n’y a pas de contenu de règle', () => {
    expect(mixExercises(candidates, [], 9, ['conj'], true)).toHaveLength(9)
    expect(candidateCount(9)).toBe(27)
  })
  it('vocabulaire : un mot de plus ; compréhension écrite : trois questions à temps égal', () => {
    expect(focusBudget({ fresh: 4, compr: 1, exercises: 6 }, ['vocab', 'lecture'])).toEqual({ fresh: 5, compr: 3, exercises: 5 })
  })
  it('ne répète jamais un type d’exercice sur le même mot, avec de vraies scènes', () => {
    const items = (pack as { items: CardItem[] }).items
    for (const scene of (scenes1 as ScenesFile).scenes) {
      const fresh = scene.words.map((w) => items.find((i) => i.id === w)!)
      for (const prio of ['lecture', 'ecoute', 'vocab', 'ecrit'] as const) {
        const out = mixExercises(buildJourExercises(fresh, items, seededRng(7), scene, candidateCount(11)), [], 11, [prio], true)
        const keys = out.map((e) => (e.kind === 'paires' ? 'paires' : `${e.kind}|${'itemId' in e ? e.itemId : ''}`))
        expect(new Set(keys).size, `${scene.id} ${prio}`).toBe(keys.length)
        expect(out.length, `${scene.id} ${prio}`).toBeGreaterThanOrEqual(9)
      }
    }
  })
})
