import { describe, expect, it, vi } from 'vitest'
import { makeUpdateChecker } from '../src/ui/sw-update'

const reg = () => ({ installing: null as unknown, update: vi.fn(async () => undefined) })

describe('recherche de mise à jour du service worker', () => {
  it('cherche, puis attend l’écart minimal avant de chercher à nouveau', async () => {
    const r = reg()
    let t = 0
    const check = makeUpdateChecker(r, { minGapMs: 1000, online: () => true, now: () => t })
    expect(await check()).toBe(true)
    t = 500
    expect(await check()).toBe(false)
    t = 1500
    expect(await check()).toBe(true)
    expect(r.update).toHaveBeenCalledTimes(2)
  })
  it('ne cherche pas pendant une installation ni hors connexion', async () => {
    const r = reg()
    r.installing = {}
    const check = makeUpdateChecker(r, { online: () => true })
    expect(await check()).toBe(false)
    r.installing = null
    const hors = makeUpdateChecker(r, { online: () => false })
    expect(await hors()).toBe(false)
    expect(r.update).not.toHaveBeenCalled()
  })
  it('une recherche qui échoue ne casse rien', async () => {
    const r = { installing: null, update: vi.fn(async () => { throw new Error('réseau') }) }
    expect(await makeUpdateChecker(r, { online: () => true })()).toBe(false)
  })
})
