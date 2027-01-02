import { describe, expect, it } from 'vitest'
import { estLent, lenteRetenue, MEMOIRE_MS, tropDeTouchersLents } from '../src/ui/fx/fluidite'

const images = (n: number, ms: number) => Array.from({ length: n }, () => ms)

describe('fluidité', () => {
  it('un appareil à 60 images par seconde n’est pas lent', () => {
    expect(estLent(images(300, 16.7))).toBe(false)
  })
  it('un appareil qui rate un tiers de ses images est lent', () => {
    expect(estLent([...images(200, 16.7), ...images(100, 70)])).toBe(true)
  })
  it('quelques à-coups isolés ne suffisent pas', () => {
    expect(estLent([...images(290, 16.7), ...images(10, 120)])).toBe(false)
  })
  it('trop peu d’images : pas de verdict', () => {
    expect(estLent(images(20, 100))).toBe(false)
  })
  it('le verdict « lent » est retenu quelques jours', () => {
    const mem = new Map<string, string>()
    ;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) }
    expect(lenteRetenue('k')).toBe(false)
    mem.set('k', String(1_000))
    expect(lenteRetenue('k', 1_000 + MEMOIRE_MS - 1)).toBe(true)
    expect(lenteRetenue('k', 1_000 + MEMOIRE_MS + 1)).toBe(false)
  })
})

describe('touchers lents', () => {
  it('un toucher lent ne suffit pas, deux oui', () => {
    expect(tropDeTouchersLents(new Set([1]))).toBe(false)
    expect(tropDeTouchersLents(new Set([1, 2]))).toBe(true)
  })
})
