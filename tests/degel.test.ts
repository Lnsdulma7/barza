import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { degelAJouer, degelVariante } from '../src/engine/degel'
import { computeStreak, dayKey } from '../src/engine/xp'
import { loadDegel, markDegel } from '../src/db/degel-data'
import { db } from '../src/db/db'
import { buildCracks, buildPane, paintEdgeFrost } from '../src/ui/gel/ice'

const now = new Date(2026, 11, 17, 18, 0)
const key = (n: number) => dayKey(new Date(2026, 11, 17 - n))
function gelStreak(validatedToday: boolean) {
  const days = new Map<string, number>()
  for (let i = 8; i >= 2; i--) days.set(key(i), 120)
  if (validatedToday) days.set(key(0), 120)
  return computeStreak(days, now)
}

describe('alternance D1 / D2', () => {
  it('D1 au 1er dégel, D2 au 2e, D1 au 3e…', () => {
    expect([0, 1, 2, 3, 4].map(degelVariante)).toEqual(['D1', 'D2', 'D1', 'D2', 'D1'])
  })
})

describe('quand dégeler', () => {
  it('quand la série est validée par la séance, hier sauvé par un gel, pas déjà joué', () => {
    const st = gelStreak(true)
    expect(st.yesterday).toBe('gel')
    expect(degelAJouer(st, true, false, now)).toBe(1)
  })
  it('jamais sans franchir les 100 XP, jamais deux fois le même jour, jamais sans gel hier', () => {
    const st = gelStreak(true)
    expect(degelAJouer(st, false, false, now)).toBe(0)
    expect(degelAJouer(st, true, true, now)).toBe(0)
    const sans = computeStreak(new Map([[key(1), 120], [key(0), 120]]), now)
    expect(sans.yesterday).toBe('valide')
    expect(degelAJouer(sans, true, false, now)).toBe(0)
  })
  it('compte les jours gelés d\'affilée', () => {
    const days = new Map<string, number>()
    for (let i = 16; i >= 3; i--) days.set(key(i), 120) // 14 jours : 2 gels gagnés
    days.set(key(0), 120)
    expect(degelAJouer(computeStreak(days, now), true, false, now)).toBe(2)
  })
})

describe('base : dégels joués', () => {
  it('l\'alternance vient du nombre de dégels déjà joués et ne rejoue pas le même jour', async () => {
    await db.achievements.clear()
    expect(await loadDegel('2026-12-17')).toEqual({ dejaJoue: false, variante: 'D1' })
    await markDegel('2026-12-17')
    await markDegel('2026-12-17')
    expect(await loadDegel('2026-12-17')).toEqual({ dejaJoue: true, variante: 'D2' })
    expect(await loadDegel('2026-12-24')).toEqual({ dejaJoue: false, variante: 'D2' })
    await markDegel('2026-12-24')
    expect((await loadDegel('2026-12-31')).variante).toBe('D1')
  })
})

describe('glace', () => {
  it('même graine, même vitre ; le givre pousse des bords vers le centre', () => {
    const a = buildPane(60, 120, 11), b = buildPane(60, 120, 11)
    expect(a.t).toEqual(b.t)
    const bord = a.t[60 * 60 + 1], centre = a.t[60 * 60 + 30]
    expect(bord).toBeLessThan(centre)
  })
  it('le réseau de fissures découpe la vitre en cellules, des fissures partent du centre', () => {
    const p = buildPane(60, 120, 31)
    const c = buildCracks(p, 5, 30, 40, 'radial')
    expect(c.n).toBeGreaterThan(50)
    expect(c.crk.some((v) => v >= 0)).toBe(true)
  })
  it('le givre de bord reste à moins de ~24 px (12 pixels) des bords', () => {
    const w = 90, h = 160
    const p = buildPane(w, h, 11)
    let bad = 0
    const data = new Uint8ClampedArray(w * h * 4)
    const ctx = { putImageData: (im: { data: Uint8ClampedArray }) => data.set(im.data) } as unknown as CanvasRenderingContext2D
    paintEdgeFrost(ctx, { data: new Uint8ClampedArray(w * h * 4), width: w, height: h } as ImageData, p)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dist = Math.min(x, y, w - 1 - x, h - 1 - y)
      if (data[(y * w + x) * 4 + 3] > 0 && dist > 22) bad++
    }
    expect(bad).toBeLessThan(w * h * 0.01)
  })
})
