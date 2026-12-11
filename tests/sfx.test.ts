import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BASE_DECAY, CRIS, clacks, MOTIFS, VIBRATIONS, masterGain, motifDuration, type SfxEvent, type Timbre } from '../src/engine/sfx-motifs'

const EVENTS = Object.keys(MOTIFS) as SfxEvent[]
const TIMBRES = Object.keys(BASE_DECAY) as Timbre[]
const ANSWERS: SfxEvent[] = ['juste', 'presque', 'faux']
const total = (p: number | number[]) => (Array.isArray(p) ? p.reduce((a, b) => a + b, 0) : p)

describe('motifs sonores', () => {
  it('couvre les 13 événements, notes triées et vélocités raisonnables', () => {
    expect(EVENTS.sort()).toEqual(['coffre', 'coffre-boucle', 'combo', 'echec', 'etape', 'faux', 'fin', 'gel', 'juste', 'objectif', 'ouverture', 'presque', 'victoire'])
    for (const ev of EVENTS) {
      const notes = MOTIFS[ev].notes
      expect(notes.length).toBeGreaterThan(0)
      notes.forEach(([midi, at, vel], i) => {
        expect(midi).toBeGreaterThanOrEqual(40)
        expect(midi).toBeLessThanOrEqual(100)
        expect(vel).toBeGreaterThan(0)
        expect(vel).toBeLessThanOrEqual(1)
        if (i) expect(at).toBeGreaterThanOrEqual(notes[i - 1][1])
      })
    }
  })

  it('les sons de réponse sont courts, le combo reste sous 1,3 s, tout sous 1,8 s', () => {
    for (const t of TIMBRES) {
      for (const ev of ANSWERS) expect(motifDuration(ev, t)).toBeLessThan(1)
      // L'ouverture du coffre (« Trésor », choisi par Léo) peut résonner un peu plus : rien ne l'attend derrière.
      for (const ev of EVENTS) expect(motifDuration(ev, t)).toBeLessThanOrEqual(ev === 'coffre' ? 2.1 : 1.8)
      expect(motifDuration('combo', t)).toBeLessThan(1.3)
    }
  })

  it("l'erreur reste grave et descendante, mais s'entend au moins autant qu'une bonne réponse (v0.12.1)", () => {
    const faux = MOTIFS.faux.notes
    expect(Math.max(...faux.map((n) => n[0]))).toBeLessThan(64)
    expect(faux.at(-1)![0]).toBeLessThan(faux[0][0])
    const energy = (ev: SfxEvent) => MOTIFS[ev].notes.reduce((a, n) => a + n[2] * (1 + (MOTIFS[ev].octave ?? 0)), 0)
    expect(energy('faux')).toBeGreaterThan(energy('juste') * 1.5)
    expect(Math.max(...MOTIFS.juste.notes.map((n) => n[2]))).toBeLessThanOrEqual(0.6)
    // Boss raté : finit sur la tonique, pas sur une note qui reste en suspens.
    const last = MOTIFS.echec.notes.at(-1)!
    expect(last[0] % 12).toBe(0)
  })

  it('vibrations : rien sur une bonne réponse, des motifs courts ailleurs', () => {
    expect(VIBRATIONS.juste).toBe(0)
    expect(total(VIBRATIONS.faux)).toBeGreaterThanOrEqual(200)
    expect(total(VIBRATIONS.faux)).toBeLessThanOrEqual(300)
    for (const ev of EVENTS) expect(total(VIBRATIONS[ev])).toBeLessThanOrEqual(300)
  })

  it('cris de Barza : 5 rafales de claquements, courtes et croissantes dans le temps', () => {
    expect(CRIS).toHaveLength(5)
    for (const cri of CRIS) {
      const c = clacks(cri)
      expect(c.length).toBeGreaterThan(2)
      expect(c.at(-1)![0]).toBeLessThan(1.5)
      for (const [, f, v] of c) {
        expect(f).toBeGreaterThan(500)
        expect(v).toBeGreaterThan(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })

  it('volume maître plafonné et borné', () => {
    expect(masterGain(0)).toBe(0)
    expect(masterGain(2)).toBeCloseTo(0.6)
    expect(masterGain(-1)).toBe(0)
    expect(masterGain(0.55)).toBeLessThan(0.3)
  })
})

describe('feedback selon les réglages', () => {
  const created: number[] = []
  const vibrate = vi.fn()

  class FakeParam { value = 0; setValueAtTime() {} linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} }
  class FakeNode { gain = new FakeParam(); frequency = new FakeParam(); threshold = new FakeParam(); ratio = new FakeParam(); type = ''; connect() {} start() {} stop() {} }
  class FakeCtx {
    state = 'running'; currentTime = 0; sampleRate = 8000; destination = new FakeNode()
    constructor() { created.push(1) }
    createGain() { return new FakeNode() } createOscillator() { return new FakeNode() }
    createBiquadFilter() { return new FakeNode() } createDynamicsCompressor() { return new FakeNode() }
    resume() { return Promise.resolve() }
  }

  beforeEach(() => {
    created.length = 0
    vibrate.mockReset()
    vi.resetModules()
    vi.stubGlobal('window', { AudioContext: FakeCtx })
    vi.stubGlobal('navigator', { vibrate })
  })
  afterEach(() => vi.unstubAllGlobals())

  async function withSettings(sounds: boolean, vibrations: boolean) {
    const { db } = await import('../src/db/db')
    await db.settings.put({ id: 'me', sounds, vibrations, theme: 'sombre', speechRate: 0.9, retention: 0.9, reduceMotion: false, newPerDay: 10 })
    return import('../src/ui/sfx')
  }

  it('sons et vibrations actifs : joue et vibre (sauf bonne réponse)', async () => {
    const { feedback } = await withSettings(true, true)
    await feedback('faux')
    expect(created.length).toBe(1)
    expect(vibrate).toHaveBeenCalledWith([70, 50, 110])
    vibrate.mockReset()
    await feedback('juste')
    expect(vibrate).not.toHaveBeenCalled()
  })

  it('Sons coupé : aucun contexte audio créé ; Vibrations coupé : aucune vibration', async () => {
    const { feedback } = await withSettings(false, false)
    await feedback('objectif')
    await feedback('faux')
    expect(created.length).toBe(0)
    expect(vibrate).not.toHaveBeenCalled()
  })

  it("sans Web Audio ni vibration, rien ne plante", async () => {
    vi.stubGlobal('window', {})
    vi.stubGlobal('navigator', {})
    const { feedback } = await withSettings(true, true)
    await expect(feedback('gel')).resolves.toBeUndefined()
  })
})
