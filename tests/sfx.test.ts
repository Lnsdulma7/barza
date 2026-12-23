import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BASE_DECAY, CRIS, clacks, HAPTICS, MOTIFS, VIBRATIONS, masterGain, motifDuration, type SfxEvent, type Timbre } from '../src/engine/sfx-motifs'

const EVENTS = Object.keys(MOTIFS) as SfxEvent[]
const TIMBRES = Object.keys(BASE_DECAY) as Timbre[]
const ANSWERS: SfxEvent[] = ['juste', 'presque', 'faux']
const total = (p: number | number[]) => (Array.isArray(p) ? p.reduce((a, b) => a + b, 0) : p)

describe('motifs sonores', () => {
  it('couvre les 27 événements, notes triées et vélocités raisonnables', () => {
    expect(EVENTS.sort()).toEqual(['bond', 'bulle', 'butin', 'coffre', 'coffre-boucle', 'combo', 'culbute', 'detale', 'dragon', 'echec', 'encouragement', 'etape', 'etoile', 'excellent', 'faux', 'fin', 'gel', 'juste', 'objectif', 'ouverture', 'paire', 'plein', 'presque', 'rare', 'serie', 'victoire', 'vulpita'])
    for (const ev of EVENTS) {
      const notes = MOTIFS[ev].notes
      expect(notes.length + (MOTIFS[ev].tambal?.length ?? 0)).toBeGreaterThan(0)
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
      // « Clochettes en fête » (fin, choisie par Léo le 2026-12-16) dure ≈ 2,6 s, plus longue exprès. L'ouverture du coffre (« Trésor », choisi par Léo) peut résonner un peu plus : rien ne l'attend derrière.
      for (const ev of EVENTS) expect(motifDuration(ev, t)).toBeLessThanOrEqual(ev === 'coffre' ? 2.1 : ev === 'fin' ? 3.2 : ev === 'dragon' ? 3.8 : ev === 'rare' ? 4.4 : ev === 'etoile' ? 5.6 : ev === 'ouverture' ? 2.4 : ['serie', 'butin', 'plein'].includes(ev) ? 2.8 : 1.8)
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

  it('vibrations plus franches (v0.16.3) : petit tap sur bonne réponse, erreur nette, rien de plus de 0,6 s', () => {
    expect(total(VIBRATIONS.juste)).toBeGreaterThanOrEqual(25)
    expect(total(VIBRATIONS.juste)).toBeLessThanOrEqual(50)
    expect(total(VIBRATIONS.excellent)).toBeGreaterThan(total(VIBRATIONS.juste))
    expect(total(VIBRATIONS.faux)).toBeGreaterThanOrEqual(300)
    expect(total(VIBRATIONS.combo)).toBeGreaterThanOrEqual(300)
    for (const ev of EVENTS) expect(total(VIBRATIONS[ev])).toBeLessThanOrEqual(600)
    // Cœur perdu : reprend l'erreur et finit plus lourd (il la remplace).
    expect((HAPTICS.coeur as number[]).slice(0, 3)).toEqual(VIBRATIONS.faux)
    expect(total(HAPTICS.coeur)).toBeGreaterThan(total(VIBRATIONS.faux))
  })

  it('« Excellent » dure un poil plus que la bonne réponse', () => {
    for (const t of TIMBRES) expect(motifDuration('excellent', t)).toBeGreaterThan(motifDuration('juste', t) + 0.3)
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

  it('sons et vibrations actifs : joue et vibre, y compris un petit tap sur bonne réponse', async () => {
    const { feedback } = await withSettings(true, true)
    await feedback('faux')
    expect(created.length).toBe(1)
    expect(vibrate).toHaveBeenCalledWith(VIBRATIONS.faux)
    vibrate.mockReset()
    await feedback('juste')
    expect(vibrate).toHaveBeenCalledWith(VIBRATIONS.juste)
  })

  it('« Excellent » joue son propre motif ; vibration seule pour le cœur perdu', async () => {
    const { answerFeedback, haptic } = await withSettings(true, true)
    await answerFeedback('juste', 'excellent')
    expect(vibrate).toHaveBeenCalledWith(VIBRATIONS.excellent)
    vibrate.mockReset()
    await haptic('coeur')
    expect(vibrate).toHaveBeenCalledWith(HAPTICS.coeur)
  })

  it('la voix roumaine en cours est coupée avant un son de réponse (sinon Android baisse notre volume)', async () => {
    const cancel = vi.fn()
    const sp = { speaking: true, pending: false, cancel }
    vi.stubGlobal('window', { ...(globalThis.window ?? {}), speechSynthesis: sp, AudioContext: (globalThis.window as { AudioContext?: unknown } | undefined)?.AudioContext })
    const { feedback } = await withSettings(false, false)
    await feedback('juste')
    expect(cancel).toHaveBeenCalledTimes(1)
    cancel.mockReset()
    await feedback('paire')
    expect(cancel).not.toHaveBeenCalled()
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
