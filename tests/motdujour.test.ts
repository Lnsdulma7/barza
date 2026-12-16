import { describe, expect, it } from 'vitest'
import { motDuJour, motsMD } from '../src/engine/motdujour'
import { dansLabel, daysUntil, nextFete, type Fete } from '../src/engine/fetes'
import type { VocabItem } from '../src/engine/content-types'

const v = (id: string, md = true, ex = true): VocabItem => ({
  id, type: 'vocab', level: 'B1', tags: [], fr: 'x', ro: id, pos: 'nom',
  md: md ? { note: 'n' } : undefined, examples: ex ? [{ ro: 'a', fr: 'b' }] : [],
})

describe('mot du jour', () => {
  it('ne garde que le vocabulaire MD avec exemple, trié', () => {
    const l = motsMD([v('b'), v('a'), v('c', false), v('d', true, false), { type: 'phrase' }])
    expect(l.map((i) => i.id)).toEqual(['a', 'b'])
  })
  it('stable dans la journée, change selon la date, rien si aucun mot', () => {
    const l = motsMD(Array.from({ length: 10 }, (_, i) => v(`m${i}`)))
    expect(motDuJour(l, '2026-12-16')).toBe(motDuJour(l, '2026-12-16'))
    const days = new Set(Array.from({ length: 20 }, (_, i) => motDuJour(l, `2026-12-${10 + i}`)!.id))
    expect(days.size).toBeGreaterThan(3)
    expect(motDuJour([], '2026-12-16')).toBeUndefined()
  })
})

const f = (id: string, mois: number, jour: number): Fete => ({
  id, ro: id, fr: id, salut: { ro: 'x', fr: 'x' }, date: { type: 'fixe', mois, jour }, icone: id, pack: `fete.${id}`, ferie: true,
})

describe('prochaine fête', () => {
  const cal = [f('craciun', 12, 25), f('anul-nou', 1, 1)]
  it('la suivante, strictement après aujourd’hui', () => {
    expect(nextFete(cal, new Date(2026, 11, 16))?.fete.id).toBe('craciun')
    expect(nextFete(cal, new Date(2026, 11, 25))?.fete.id).toBe('anul-nou')
    expect(nextFete(cal, new Date(2026, 11, 25))?.date.getFullYear()).toBe(2027)
  })
  it('compte les jours et les dit simplement', () => {
    expect(daysUntil(new Date(2026, 11, 25), new Date(2026, 11, 16))).toBe(9)
    expect(daysUntil(new Date(2027, 2, 29), new Date(2027, 2, 27))).toBe(2)
    expect(dansLabel(9)).toBe('Dans 9 jours')
    expect(dansLabel(1)).toBe('Demain')
  })
})
