// Sons de l'achat en boutique (v0.48) : pièces, tampon, notes de fin, et « Hora de noce » pour un objet cher.
// Synthèse Web Audio, rien d'enregistré. Tout passe par un bus à part qu'on coupe en fondu (toucher pour passer,
// sortie de la fiche). Rien ne joue si l'interrupteur « Sons » est coupé (synthOut).
import { horaNoce } from '../../engine/achat-music'
import { synthOut } from '../sfx'

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const tambalCache = new Map<number, AudioBuffer>()

export interface AchatSound {
  clink(t?: number, v?: number): void
  tampon(): void
  fin(): void
  /** Lance la Hora de noce ; renvoie sa durée (ms). */
  hora(): number
  stop(fadeMs?: number): void
}

export async function achatSound(): Promise<AchatSound | undefined> {
  const o = await synthOut()
  if (!o) return undefined
  const { c } = o
  const bus = c.createGain()
  bus.gain.value = 1
  bus.connect(o.out)
  const srcs: AudioScheduledSourceNode[] = []
  const now = () => c.currentTime
  const keep = <T extends AudioScheduledSourceNode>(s: T) => { srcs.push(s); return s }
  const env = (g: GainNode, t: number, a: number, peak: number, d: number) => {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
  }
  function clink(t = 0, v = 0.2) {
    const t0 = now() + t, f = 2400 + Math.random() * 900
    const car = keep(c.createOscillator()), mod = keep(c.createOscillator()), mg = c.createGain(), g = c.createGain()
    car.frequency.value = f; mod.frequency.value = f * 1.47; mg.gain.value = f * 0.8
    mod.connect(mg); mg.connect(car.frequency); car.connect(g); g.connect(bus)
    env(g, t0, 0.002, v, 0.22)
    car.start(t0); mod.start(t0); car.stop(t0 + 0.3); mod.stop(t0 + 0.3)
  }
  function bois(m: number, t: number, v = 0.35) {
    const t0 = now() + t, o1 = keep(c.createOscillator()), o2 = keep(c.createOscillator()), g = c.createGain(), g2 = c.createGain()
    o1.frequency.value = mtof(m); o2.frequency.value = mtof(m) * 4; g2.gain.value = 0.18
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus)
    env(g, t0, 0.004, v, 0.5)
    o1.start(t0); o2.start(t0); o1.stop(t0 + 0.6); o2.stop(t0 + 0.6)
  }
  function noise(t: number, dur: number, f0: number, f1: number, v: number, type: BiquadFilterType = 'bandpass') {
    const t0 = now() + t, n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    const s = keep(c.createBufferSource()), f = c.createBiquadFilter(), g = c.createGain()
    s.buffer = b; f.type = type; f.Q.value = 1.2
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur)
    s.connect(f); f.connect(g); g.connect(bus)
    env(g, t0, 0.01, v, dur)
    s.start(t0); s.stop(t0 + dur + 0.05)
  }
  function kick(t: number, v: number) {
    const t0 = now() + t, osc = keep(c.createOscillator()), g = c.createGain()
    osc.frequency.setValueAtTime(110, t0); osc.frequency.exponentialRampToValueAtTime(40, t0 + 0.12)
    osc.connect(g); g.connect(bus); env(g, t0, 0.002, v, 0.16)
    osc.start(t0); osc.stop(t0 + 0.2)
  }
  function bell(m: number, t: number, v: number) {
    const t0 = now() + t, osc = keep(c.createOscillator()), g = c.createGain()
    osc.type = 'triangle'; osc.frequency.value = mtof(m)
    osc.connect(g); g.connect(bus); env(g, t0, 0.002, v, 0.9)
    osc.start(t0); osc.stop(t0 + 1)
  }
  // țambal : corde pincée (Karplus-Strong), générée une seule fois par note.
  function tambal(m: number, t: number, v: number, len: number) {
    let b = tambalCache.get(m)
    if (!b || b.sampleRate !== c.sampleRate) {
      const f = mtof(m), N = Math.max(2, Math.round(c.sampleRate / f)), L = Math.floor(c.sampleRate * 1.3)
      b = c.createBuffer(1, L, c.sampleRate)
      const d = b.getChannelData(0), buf = new Float32Array(N)
      for (let i = 0; i < N; i++) buf[i] = Math.random() * 2 - 1
      for (let i = 0, j = 0; i < L; i++) { const nx = (j + 1) % N, y = buf[j]; buf[j] = 0.5 * (buf[j] + buf[nx]) * 0.996; d[i] = y; j = nx }
      tambalCache.set(m, b)
    }
    const s = keep(c.createBufferSource()), g = c.createGain(), t0 = now() + t
    s.buffer = b
    g.gain.setValueAtTime(v, t0); g.gain.setValueAtTime(v, t0 + Math.min(1.2, len)); g.gain.linearRampToValueAtTime(0, t0 + Math.min(1.3, len + 0.25))
    s.connect(g); g.connect(bus); s.start(t0)
  }
  function accordeon(ms: number[], t: number, dur: number, v: number) {
    const t0 = now() + t, g = c.createGain(), lp = c.createBiquadFilter(), trem = keep(c.createOscillator()), tg = c.createGain()
    lp.type = 'lowpass'; lp.frequency.value = 2200
    trem.frequency.value = 6; tg.gain.value = v * 0.3; trem.connect(tg); tg.connect(g.gain)
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.03)
    g.gain.setValueAtTime(v, t0 + Math.max(0.04, dur - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t0 + dur)
    lp.connect(g); g.connect(bus)
    for (const m of ms) for (const det of [-6, 6]) {
      const o1 = keep(c.createOscillator())
      o1.type = 'sawtooth'; o1.frequency.value = mtof(m); o1.detune.value = det
      o1.connect(lp); o1.start(t0); o1.stop(t0 + dur + 0.02)
    }
    trem.start(t0); trem.stop(t0 + dur + 0.02)
  }
  return {
    clink,
    tampon() {
      const t0 = now(), osc = keep(c.createOscillator()), g = c.createGain()
      osc.frequency.setValueAtTime(150, t0); osc.frequency.exponentialRampToValueAtTime(45, t0 + 0.18)
      osc.connect(g); g.connect(bus); env(g, t0, 0.003, 0.6, 0.25)
      osc.start(t0); osc.stop(t0 + 0.3)
      noise(0, 0.08, 1800, 600, 0.25)
    },
    fin() { bois(86, 0, 0.3); bois(91, 0.1, 0.3) },
    hora() {
      const { events, ms } = horaNoce()
      for (const e of events) {
        if (e.k === 'tambal') tambal(e.m, e.t, e.v, e.len)
        else if (e.k === 'bois') bois(e.m, e.t, e.v)
        else if (e.k === 'accordeon') accordeon(e.ms, e.t, e.d, e.v)
        else if (e.k === 'kick') kick(e.t, e.v)
        else if (e.k === 'tamb') noise(e.t, 0.07, 9000, 7000, e.v, 'highpass')
        else bell(e.m, e.t, e.v)
      }
      return ms
    },
    stop(fadeMs = 150) {
      const t = now()
      bus.gain.cancelScheduledValues(t)
      bus.gain.setValueAtTime(bus.gain.value, t)
      bus.gain.linearRampToValueAtTime(0, t + fadeMs / 1000)
      setTimeout(() => { for (const s of srcs) { try { s.stop() } catch { /* déjà arrêtée */ } } bus.disconnect() }, fadeMs + 30)
    },
  }
}
