import { describe, expect, it } from 'vitest'
import pack from '../content/packs/core.b1.famille-quotidien.json'
import type { CardItem } from '../src/engine/packs'
import { gradeText, seededRng } from '../src/engine/quiz'
import {
  bonusApparition, buildDuel, DUEL_QUESTIONS, duelApparition, duelEnd, duelToday, duelXp, MINI_BOSSES, startTry, type DuelState,
} from '../src/engine/duel'
import { attemptEvent, scoreDay, totalXp } from '../src/engine/xp'

const items = (pack as { items: CardItem[] }).items.filter((i) => i.type === 'vocab' || i.type === 'phrase')
const day = (n: number) => new Date(Date.UTC(2026, 11, 17 + n)).toISOString().slice(0, 10)

describe('rotation des mini boss', () => {
  it('16 boss, tous différents avant de recommencer, jamais deux jours de suite le même', () => {
    expect(MINI_BOSSES).toHaveLength(16)
    let s: DuelState | undefined
    const seen: string[] = []
    for (let n = 0; n < 48; n++) {
      s = duelToday(s, day(n), seededRng(n + 1))
      seen.push(s.boss)
    }
    for (let k = 0; k < 3; k++) expect(new Set(seen.slice(k * 16, k * 16 + 16)).size).toBe(16)
    for (let n = 1; n < seen.length; n++) expect(seen[n]).not.toBe(seen[n - 1])
  })
  it('le même duel toute la journée, essais et victoire gardés', () => {
    const a = duelToday(undefined, day(0), seededRng(1))
    const b = startTry({ ...a, won: true })
    expect(duelToday(b, day(0), seededRng(99))).toBe(b)
    const c = duelToday(b, day(1), seededRng(2))
    expect(c.tries).toBe(0)
    expect(c.won).toBe(false)
  })
})

describe('barème', () => {
  it('3 XP par bonne réponse, +1 par réponse en combo dès la 3e : 21 au plus', () => {
    expect([1, 2, 3, 4, 5].map((k) => duelXp(k, 0))).toEqual([3, 3, 4, 5, 6])
    expect([1, 2, 3, 4, 5].reduce((n, k) => n + duelXp(k, 0), 0)).toBe(21)
  })
  it('moitié à la 1re revanche, rien ensuite', () => {
    expect(duelXp(1, 1)).toBe(2)
    expect(duelXp(5, 1)).toBe(3)
    expect(duelXp(5, 2)).toBe(0)
  })
  it('1 faute permise, la 2e fait perdre', () => {
    expect(duelEnd(2, 1)).toBeUndefined()
    expect(duelEnd(3, 2)).toBe('perdu')
    expect(duelEnd(5, 1)).toBe('gagne')
    expect(duelEnd(5, 0)).toBe('gagne')
  })
  it("l'XP du duel est fixée : ni combo général, ni gains dégressifs", () => {
    const at = new Date(2026, 11, 17, 9)
    const ev = [3, 3, 4].map((x, k) => attemptEvent({ itemId: 'voc.x', exercise: 'duel:taper', correct: true, at: new Date(at.getTime() + k), fixedXp: x })!)
    ev.push(attemptEvent({ itemId: 'voc.x', exercise: 'duel:taper', correct: false, at: new Date(at.getTime() + 9), fixedXp: 0 })!)
    expect(totalXp(scoreDay(ev))).toBe(10)
  })
})

describe('apparitions', () => {
  it('duel : Irruption, Face-à-face, Sortie de l’ombre à tour de rôle', () => {
    const a = [0, 1, 2, 3].map((n) => duelApparition(day(n)))
    expect(new Set(a.slice(0, 3))).toEqual(new Set(['irruption', 'face', 'ombre']))
    expect(a[3]).toBe(a[0])
  })
  it('bonus : Étoile filante et Paquet-cadeau un jour sur deux', () => {
    expect(bonusApparition(day(0))).not.toBe(bonusApparition(day(1)))
    expect(bonusApparition(day(2))).toBe(bonusApparition(day(0)))
  })
})

describe('questions', () => {
  it('5 questions de production, sans QCM, mots du jour d’abord, sans doublon', () => {
    for (let seed = 1; seed < 30; seed++) {
      const rng = seededRng(seed)
      const today = items.slice(seed, seed + 5)
      const qs = buildDuel(today, items.slice(0, 60), items, rng)
      expect(qs).toHaveLength(DUEL_QUESTIONS)
      expect(qs.every((q) => !q.choices)).toBe(true)
      expect(new Set(qs.map((q) => q.itemId)).size).toBe(5)
      expect(today.some((t) => t.id === qs[0].itemId)).toBe(true)
      expect(qs.map((q) => q.duel)).toContain('dictee')
      const ordre = qs.find((q) => q.duel === 'ordre')
      if (ordre) expect(ordre.extra).toBe(2)
    }
  })
  it('la dictée accepte la phrase sans ponctuation ni majuscule', () => {
    const qs = buildDuel(items.slice(0, 8), items, items, seededRng(3))
    const d = qs.find((q) => q.duel === 'dictee')!
    expect(gradeText(d.answer.toLowerCase().replace(/[.!?]/g, ''), d.accepted!)).toBe('juste')
  })
  it('peu de contenu : complète avec des mots à traduire', () => {
    const qs = buildDuel([], items.slice(0, 6), items, seededRng(5))
    expect(qs.length).toBe(5)
  })
})
