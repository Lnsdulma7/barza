// Sons et vibrations des pages d'arrivée (v0.40) : Web Audio, aucun fichier. Țambal (corde pincée), flûte, cuivres,
// cloche, bruits. Suit « Sons » et « Vibrations » des Réglages ; tout se coupe en quittant la page.
import { db, DEFAULT_SETTINGS } from '../../db/db'
import { audioContext } from '../sfx'

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

export class ArriveeAudio {
  private c: AudioContext | null = null
  private master: GainNode | null = null
  private rev: ConvolverNode | null = null
  private noiseBuf: AudioBuffer | null = null
  private ks = new Map<number, AudioBuffer>()
  private live = false
  private vibrations = true

  /** À appeler à l'ouverture de la page : lit les réglages et réveille l'audio si le navigateur le permet. */
  start(): Promise<void> {
    if (this.live) return Promise.resolve()
    return (this.starting ??= this.demarrer().finally(() => { this.starting = undefined }))
  }
  private starting: Promise<void> | undefined
  private async demarrer(): Promise<void> {
    const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me').catch(() => undefined)) }
    this.vibrations = s.vibrations
    if (!s.sounds) return
    const c = audioContext()
    if (!c) return
    if (c.state === 'suspended') { try { await Promise.race([c.resume(), new Promise((r) => setTimeout(r, 300))]) } catch { return } }
    if (c.state !== 'running') return
    this.c = c
    const comp = c.createDynamicsCompressor()
    comp.threshold.value = -14; comp.ratio.value = 4
    const m = c.createGain()
    m.gain.value = 0.85
    m.connect(comp).connect(c.destination)
    const rv = c.createConvolver()
    const len = Math.floor(c.sampleRate * 2.2)
    const b = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) }
    rv.buffer = b
    const rg = c.createGain()
    rg.gain.value = 0.3
    rv.connect(rg).connect(m)
    this.master = m; this.rev = rv; this.live = true
  }

  /** Coupe tout ce qui est programmé (changement de page, fermeture). */
  stop() {
    if (this.c && this.master) {
      const m = this.master
      m.gain.setTargetAtTime(0, this.c.currentTime, 0.05)
      setTimeout(() => m.disconnect(), 400)
    }
    this.live = false
  }

  vibe(p: number | number[]) {
    if (!this.vibrations || typeof navigator === 'undefined' || !navigator.vibrate) return
    try { navigator.vibrate(p) } catch { /* vibration refusée */ }
  }

  private t(t: number) { return this.c!.currentTime + t }
  private out(n: AudioNode, wet = 0.3, pan = 0) {
    let x: AudioNode = n
    if (pan && typeof this.c!.createStereoPanner === 'function') { const p = this.c!.createStereoPanner(); p.pan.value = pan; n.connect(p); x = p }
    x.connect(this.master!)
    const s = this.c!.createGain(); s.gain.value = wet
    x.connect(s).connect(this.rev!)
  }
  private ksBuf(m: number) {
    let b = this.ks.get(m)
    if (b) return b
    const c = this.c!, sr = c.sampleRate, N = Math.round(sr / hz(m)), len = Math.floor(sr * 1.8)
    b = c.createBuffer(1, len, sr)
    const d = b.getChannelData(0), buf = new Float32Array(N)
    for (let i = 0; i < N; i++) buf[i] = Math.random() * 2 - 1
    let p = 0
    const damp = m > 84 ? 0.99 : 0.996
    for (let i = 0; i < len; i++) { const nx = (p + 1) % N; d[i] = buf[p]; buf[p] = (buf[p] + buf[nx]) * 0.5 * damp; p = nx }
    this.ks.set(m, b)
    return b
  }

  /** Corde pincée (țambal). */
  pluck(m: number, t = 0, v = 0.45, pan = 0) {
    if (!this.live) return
    const c = this.c!, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter()
    f.type = 'lowpass'; f.frequency.value = 5200
    s.buffer = this.ksBuf(m); g.gain.value = v
    s.connect(f).connect(g); this.out(g, 0.38, pan)
    s.start(this.t(t))
  }
  tambal(m: number, t = 0, v = 0.4) { this.pluck(m, t, v, -0.15); this.pluck(m + 12, t + 0.004, v * 0.35, 0.15) }

  flute(m: number, t: number, d: number, v = 0.16) {
    if (!this.live) return
    const c = this.c!, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), g2 = c.createGain()
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = hz(m); o2.frequency.value = hz(m)
    l.frequency.value = 5.3
    lg.gain.setValueAtTime(0, this.t(t)); lg.gain.linearRampToValueAtTime(hz(m) * 0.008, this.t(t + 0.25))
    l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency)
    g2.gain.value = 0.25; o2.connect(g2).connect(g); o.connect(g)
    g.gain.setValueAtTime(0, this.t(t)); g.gain.linearRampToValueAtTime(v, this.t(t + 0.08))
    g.gain.setValueAtTime(v, this.t(t + d - 0.12)); g.gain.linearRampToValueAtTime(0, this.t(t + d + 0.15))
    this.out(g, 0.45)
    for (const x of [o, o2, l]) { x.start(this.t(t)); x.stop(this.t(t + d + 0.3)) }
    this.noise(t, d * 0.6, v * 0.12, 'bandpass', hz(m) * 2, 0.45)
  }

  brass(m: number, t: number, d: number, v = 0.1) {
    if (!this.live) return
    const c = this.c!, g = c.createGain(), f = c.createBiquadFilter()
    f.type = 'lowpass'; f.Q.value = 2
    f.frequency.setValueAtTime(300, this.t(t)); f.frequency.linearRampToValueAtTime(2600, this.t(t + 0.07)); f.frequency.linearRampToValueAtTime(1500, this.t(t + 0.3))
    for (const dt of [-7, 7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = dt; o.connect(f); o.start(this.t(t)); o.stop(this.t(t + d + 0.3)) }
    f.connect(g)
    g.gain.setValueAtTime(0, this.t(t)); g.gain.linearRampToValueAtTime(v, this.t(t + 0.04)); g.gain.setValueAtTime(v * 0.8, this.t(t + d - 0.1)); g.gain.linearRampToValueAtTime(0, this.t(t + d + 0.2))
    this.out(g, 0.3)
  }

  bell(m: number, t = 0, v = 0.12, ratio = 3.5, dec = 1.8) {
    if (!this.live) return
    const c = this.c!, o = c.createOscillator(), mo = c.createOscillator(), mg = c.createGain(), g = c.createGain()
    o.frequency.value = hz(m); mo.frequency.value = hz(m) * ratio
    mg.gain.setValueAtTime(hz(m) * 2.2, this.t(t)); mg.gain.exponentialRampToValueAtTime(1, this.t(t + dec))
    mo.connect(mg).connect(o.frequency)
    g.gain.setValueAtTime(0, this.t(t)); g.gain.linearRampToValueAtTime(v, this.t(t + 0.005)); g.gain.exponentialRampToValueAtTime(0.0005, this.t(t + dec))
    o.connect(g); this.out(g, 0.5)
    for (const x of [o, mo]) { x.start(this.t(t)); x.stop(this.t(t + dec + 0.1)) }
  }

  noise(t: number, d: number, v: number, type: BiquadFilterType = 'highpass', f = 1000, q = 0.7, f2?: number) {
    if (!this.live) return
    const c = this.c!
    if (!this.noiseBuf) { this.noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d0 = this.noiseBuf.getChannelData(0); for (let i = 0; i < d0.length; i++) d0[i] = Math.random() * 2 - 1 }
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain()
    s.buffer = this.noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, this.t(t))
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, this.t(t + d))
    fl.Q.value = q
    g.gain.setValueAtTime(0, this.t(t)); g.gain.linearRampToValueAtTime(v, this.t(t + Math.min(0.02, d / 4))); g.gain.exponentialRampToValueAtTime(0.0005, this.t(t + d))
    s.connect(fl).connect(g); this.out(g, 0.25)
    s.start(this.t(t), Math.random()); s.stop(this.t(t + d + 0.05))
  }

  kick(t = 0, v = 0.5, f = 120) {
    if (!this.live) return
    const c = this.c!, o = c.createOscillator(), g = c.createGain()
    o.frequency.setValueAtTime(f * 2.2, this.t(t)); o.frequency.exponentialRampToValueAtTime(f * 0.45, this.t(t + 0.16))
    g.gain.setValueAtTime(v, this.t(t)); g.gain.exponentialRampToValueAtTime(0.001, this.t(t + 0.35))
    o.connect(g); this.out(g, 0.12); o.start(this.t(t)); o.stop(this.t(t + 0.4))
  }
  snare(t: number, v = 0.25) { this.noise(t, 0.18, v, 'highpass', 1800); this.kick(t, v * 0.4, 180) }
  crash(t: number, v = 0.18) { this.noise(t, 1.6, v, 'highpass', 5000, 0.5) }
  whoosh(t: number, d: number, v = 0.2, a = 300, b = 2400) { this.noise(t, d, v, 'bandpass', a, 1.2, b) }
  clank(t: number, v = 0.12) { this.bell(88, t, v, 2.76, 0.35); this.bell(95, t + 0.01, v * 0.6, 3.9, 0.25); this.noise(t, 0.06, v, 'highpass', 4000) }
  crackle(t: number, d: number, dens = 18, v = 0.06) { for (let i = 0; i < d * dens; i++) this.noise(t + Math.random() * d, 0.012 + Math.random() * 0.02, v * (0.4 + Math.random()), 'highpass', 2500 + Math.random() * 3000) }

  // --- Gel et dégel (v0.41) : froid, craquements, verre, souffle de flamme.
  frostCrackle(t: number, d: number, dens = 40, v = 0.05) {
    for (let i = 0; i < d * dens; i++) { const u = Math.random(); this.noise(t + u * d, 0.008 + Math.random() * 0.018, v * (0.3 + u) * (0.5 + Math.random()), 'highpass', 3500 + u * 5000) }
  }
  iceTing(t: number, m: number, v = 0.06) { this.bell(m, t, v, 2.76, 1.2); this.bell(m + 19, t + 0.003, v * 0.35, 5.4, 0.5) }
  wind(t: number, d: number, v = 0.18) { this.noise(t, d, v, 'bandpass', 300, 1.4, 1400); this.noise(t + d * 0.3, d * 0.7, v * 0.6, 'bandpass', 900, 2, 350) }
  crack(t: number, v = 0.35) {
    this.noise(t, 0.05, v, 'highpass', 1800, 0.7); this.noise(t, 0.18, v * 0.5, 'bandpass', 2400, 3, 700)
    this.kick(t, v * 0.5, 140); this.bell(91 + ((Math.random() * 4) | 0), t + 0.01, 0.03, 4.1, 0.25)
  }
  tinkles(t: number, n = 24, d = 0.9, v = 0.045) { for (let i = 0; i < n; i++) { const u = Math.random(); this.iceTing(t + u * d, 88 + ((Math.random() * 20) | 0), v * (1 - u * 0.6)) } }
  peck(t: number, v = 0.4) { this.kick(t, v, 420); this.noise(t, 0.03, v * 0.6, 'bandpass', 2600, 2) }
  flameWhoosh(t: number, v = 0.22) { this.noise(t, 0.7, v, 'bandpass', 220, 1, 2600); this.noise(t + 0.05, 0.5, v * 0.6, 'lowpass', 500, 0.7) }
}
