import { describe, expect, it } from 'vitest'
import { INVITE_KEY, markInvite, takeInvite } from '../src/engine/invite'

const mem = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }
}

describe('invitation à jouer (cœurs ≤ 2)', () => {
  it('ne marque rien au-dessus de 2 cœurs', () => {
    const s = mem()
    markInvite(3, '2026-12-17', s)
    expect(s.m.has(INVITE_KEY)).toBe(false)
  })
  it('marque à 2, 1 et 0 cœur', () => {
    for (const n of [2, 1, 0]) {
      const s = mem()
      markInvite(n, '2026-12-17', s)
      expect(s.m.get(INVITE_KEY)).toBe('2026-12-17')
    }
  })
  it('se joue une seule fois au retour', () => {
    const s = mem()
    markInvite(2, '2026-12-17', s)
    expect(takeInvite('2026-12-17', 2, s)).toBe(true)
    expect(takeInvite('2026-12-17', 2, s)).toBe(false)
  })
  it('rien si les cœurs ont été rendus (> 2) ou si le signal date d\'un autre jour', () => {
    const s = mem()
    markInvite(1, '2026-12-17', s)
    expect(takeInvite('2026-12-17', 4, s)).toBe(false)
    markInvite(1, '2026-12-16', s)
    expect(takeInvite('2026-12-17', 1, s)).toBe(false)
  })
  it('stockage indisponible : aucune erreur', () => {
    expect(() => markInvite(1, 'd', undefined)).not.toThrow()
    expect(takeInvite('d', 1, undefined)).toBe(false)
  })
})
