import { describe, expect, it } from 'vitest'
import { conjSignal, freshSug, gramSignal, nextSuggestion, oralSignal, quizSignal, type AttemptLite, type Signal } from '../src/engine/suggestions'

const now = new Date('2026-12-18T20:00:00')
const ago = (d: number) => new Date(now.getTime() - d * 86_400_000)
const att = (exercise: string, correct: boolean, d = 1, itemId = 'x'): AttemptLite => ({ itemId, exercise, correct, at: ago(d) })

describe('signaux', () => {
  it('grammaire : 3 erreurs sur une même leçon', () => {
    expect(gramSignal(new Map([['a', 2]]), () => 'A')).toBeUndefined()
    const s = gramSignal(new Map([['a', 2], ['b', 4]]), (id) => `Leçon ${id}`)
    expect(s?.arg).toBe('b')
    expect(s?.why).toContain('4 erreurs')
  })
  it('conjugaison : 3 ratés sur un même temps cette semaine', () => {
    const a = [att('conj-tableau:imperfect', false), att('conj-sprint:imperfect', false), att('conj-sprint:imperfect', false), att('conj-sprint:imperfect', true), att('conj-sprint:prezent', false)]
    const s = conjSignal(a, now, (t) => (t === 'imperfect' ? 'Imparfait' : t))
    expect(s?.arg).toBe('imperfect')
    expect(s?.why).toBe('3 ratés sur 4 au imparfait cette semaine.')
    expect(conjSignal([att('conj-sprint:imperfect', false), att('conj-sprint:imperfect', false)], now, (t) => t)).toBeUndefined()
    expect(conjSignal([1, 2, 3].map(() => att('conj-sprint:imperfect', false, 9)), now, (t) => t)).toBeUndefined()
  })
  it('quiz : 5 mots d’un thème ratés ou en retard', () => {
    const vocab = ['a', 'b', 'c', 'd', 'e', 'f'].map((l) => ({ id: `voc.${l}`, themes: ['famille'] }))
    const due = new Set(['voc.a', 'voc.b', 'voc.c'])
    const a = [att('qcm-ro-fr', false, 2, 'voc.d'), att('taper', false, 3, 'voc.e')]
    const s = quizSignal(vocab, a, due, now, (t) => t)
    expect(s?.ids?.length).toBe(5)
    expect(quizSignal(vocab, [], due, now, (t) => t)).toBeUndefined()
  })
  it('oral : 4 jours sans répétition, seulement si on en a déjà fait', () => {
    expect(oralSignal([], now)).toBeUndefined()
    expect(oralSignal([{ at: ago(2) }], now)).toBeUndefined()
    expect(oralSignal([{ at: ago(5) }, { at: ago(9) }], now)?.why).toContain('5 jours')
  })
})

describe('choix du jour', () => {
  const sig = (cat: Signal['cat'], score: number): Signal => ({ cat, score, why: '' })
  it('3 au plus, une par catégorie, le plus urgent d’abord', () => {
    const all = [sig('gram', 4), sig('conj', 7), sig('quiz', 5), sig('oral', 4)]
    let m = freshSug('d')
    const out: string[] = []
    for (let i = 0; i < 6; i++) { const r = nextSuggestion(all, m, 'd'); m = r.memory; if (r.signal) out.push(r.signal.cat) }
    expect(out).toEqual(['conj', 'quiz', 'gram'])
  })
  it('« Plus tard » arrête la journée', () => {
    const m = { ...freshSug('d'), stopped: true }
    expect(nextSuggestion([sig('gram', 4)], m, 'd').signal).toBeUndefined()
  })
  it('un autre jour, on repart', () => {
    const m = { day: 'd', shown: ['gram' as const], stopped: true }
    expect(nextSuggestion([sig('gram', 4)], m, 'e').signal?.cat).toBe('gram')
  })
  it('rien sans signal', () => {
    expect(nextSuggestion([], undefined, 'd').signal).toBeUndefined()
  })
})
