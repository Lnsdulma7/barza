// Sons de l'accueil animé, des pages « regagner un cœur » et des suggestions (v0.45, choix de Léo le 2026-12-18).
// Synthèse Web Audio, aucun fichier. Chaque son est une fonction qui reçoit les sorties audio (voir sfx.ts, synthOut).
import { buzz, synthOut } from '../sfx'
import { BRAISE_VIBRATION } from '../../engine/press-fx'

type S = { c: AudioContext; out: AudioNode; rv: AudioNode }
type Partials = readonly (readonly [number, number])[]
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const BELL: Partials = [[1, 1], [2.76, 0.3], [5.4, 0.1]]
const MAR: Partials = [[1, 1], [4, 0.18], [9.2, 0.05]]

interface V { f: number; t?: number; dur?: number; type?: OscillatorType; v?: number; a?: number; partials?: Partials; lp?: number; vib?: number }
function voice(S: S, { f, t = 0, dur = 1, type = 'sine', v = 0.2, a = 0.012, partials, lp, vib = 0 }: V) {
  const { c } = S
  const t0 = c.currentTime + t
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(v, t0 + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dur)
  let node: AudioNode = g
  if (lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp; g.connect(l); node = l }
  node.connect(S.out); node.connect(S.rv)
  for (const [m, amp] of partials ?? [[1, 1]]) {
    const o = c.createOscillator(), og = c.createGain()
    o.type = type; o.frequency.value = f * m; og.gain.value = amp
    o.connect(og); og.connect(g)
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + a + dur + 0.1) }
    o.start(t0); o.stop(t0 + a + dur + 0.1)
  }
}
function pluck(S: S, f: number, t = 0, v = 0.3, bright = 0.5) {
  const { c } = S
  const sr = c.sampleRate, N = Math.round(sr / f), len = Math.round(sr * 1.4)
  const b = c.createBuffer(1, len, sr), d = b.getChannelData(0), buf = new Float32Array(N)
  for (let i = 0; i < N; i++) buf[i] = Math.random() * 2 - 1
  let p = 0
  for (let i = 0; i < len; i++) { const x = buf[p]; buf[p] = (x + buf[(p + 1) % N]) * 0.5 * 0.997; d[i] = x; p = (p + 1) % N }
  const src = c.createBufferSource(); src.buffer = b
  const g = c.createGain(), t0 = c.currentTime + t
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3)
  const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 2400 + bright * 2000
  src.connect(l); l.connect(g); g.connect(S.out); g.connect(S.rv); src.start(t0)
}
function noise(S: S, t = 0, dur = 0.5, f0 = 300, f1 = 1400, v = 0.12, q = 0.9) {
  const { c } = S
  const t0 = c.currentTime + t, n = Math.ceil(c.sampleRate * (dur + 0.05))
  const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource(); src.buffer = b
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q
  f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + Math.min(0.02, dur * 0.3) + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(f); f.connect(g); g.connect(S.out); g.connect(S.rv); src.start(t0)
}
/** Barza claque du bec : petits coups de bois qui accélèrent. */
function clatter(S: S, t = 0) {
  let x = t
  for (let i = 0; i < 14; i++) { noise(S, x, 0.028, i % 2 ? 2300 : 1600, i % 2 ? 2100 : 1500, 0.32, 5); voice(S, { f: i % 2 ? 980 : 820, t: x, dur: 0.03, v: 0.07, a: 0.002 }); x += 0.07 - i * 0.0026 }
}

type Recipe = (S: S) => void
export const SONS = {
  /** « Émerveillement » (choix de Léo) : glissé de harpe, clochettes, un souffle doux dessous. */
  emerveil: (S) => {
    ;[72, 76, 79, 83, 86, 88].forEach((m, i) => voice(S, { f: mtof(m), t: i * 0.045, dur: 0.9, type: 'triangle', v: 0.12, a: 0.006, lp: 3200 }))
    ;[96, 100, 103].forEach((m, i) => voice(S, { f: mtof(m), t: 0.28 + i * 0.07, dur: 1.1, partials: BELL, v: 0.05, a: 0.003 }))
    voice(S, { f: mtof(64), t: 0.05, dur: 1.2, type: 'triangle', v: 0.05, a: 0.25, lp: 1400 })
    voice(S, { f: mtof(71), t: 0.05, dur: 1.2, type: 'triangle', v: 0.04, a: 0.25, lp: 1400 })
  },
  titre: (S) => { const sc = [60, 62, 64, 67, 69, 72, 74, 76, 79]; for (let i = 0; i < 10; i += 2) pluck(S, mtof(sc[Math.min(sc.length - 1, i >> 1)] + 12), i * 0.06, 0.12, 0.4) },
  nom: (S) => {
    ;[84, 88, 91].forEach((m, i) => voice(S, { f: mtof(m), t: i * 0.03, dur: 0.9, partials: BELL, v: 0.07, a: 0.003 }))
    for (let i = 0; i < 6; i++) voice(S, { f: mtof(96 + (i * 5) % 12), t: 0.12 + i * 0.05, dur: 0.25, v: 0.025, a: 0.002 })
  },
  ctaIn: (S) => { noise(S, 0, 0.5, 220, 1200, 0.1); [55, 62, 67].forEach((m, i) => pluck(S, mtof(m), 0.25 + i * 0.03, 0.14, 0.35)) },
  /** Session finie : cloches, puis Barza claque du bec. */
  termine: (S) => { [79, 83, 86, 91, 95].forEach((m, i) => voice(S, { f: mtof(m), t: i * 0.11, dur: 1.3, partials: BELL, v: 0.09, a: 0.003 })); clatter(S, 0.55) },
  /** Invitation de chaque page cœur. */
  vendange: (S) => { [0, 0.5, 1, 1.5, 2].forEach((t, i) => { voice(S, { f: mtof(72 + [0, 2, 4, 7, 9][i]), t: t + 0.9, dur: 0.35, partials: MAR, v: 0.18, a: 0.003 }); noise(S, t + 0.88, 0.06, 900, 500, 0.06, 3) }); voice(S, { f: mtof(88), t: 3, dur: 1, partials: BELL, v: 0.06 }) },
  marche: (S) => { [0, 0.32, 0.64, 0.96, 1.28].forEach((t, i) => voice(S, { f: 2400 + i * 120, t: t + 0.55, dur: 0.22, partials: [[1, 1], [1.5, 0.4], [2.7, 0.2]], v: 0.05, a: 0.002 })); voice(S, { f: mtof(88), t: 1.95, dur: 0.7, partials: BELL, v: 0.08 }); voice(S, { f: mtof(91), t: 2.05, dur: 0.9, partials: BELL, v: 0.06 }) },
  drum: (S) => { [0, 0.28].forEach((t) => voice(S, { f: mtof(84), t: 0.2 + t, dur: 0.9, partials: [[1, 1], [2.4, 0.35], [3.9, 0.12]], v: 0.1, a: 0.002 })); noise(S, 0.8, 1.4, 120, 260, 0.05, 1.2); voice(S, { f: mtof(79), t: 2.4, dur: 1, partials: BELL, v: 0.07 }) },
  placinte: (S) => { noise(S, 0.1, 0.9, 160, 520, 0.12, 0.8); [55, 59, 62, 67].forEach((m, i) => pluck(S, mtof(m), 0.5 + i * 0.07, 0.18, 0.35)); voice(S, { f: mtof(83), t: 1.25, dur: 1, partials: BELL, v: 0.07 }) },
  cosuri: (S) => { [0, 0.5, 1, 1.5, 2].forEach((t, i) => { noise(S, t + 0.1, 0.28, 500, 2200, 0.08, 1.4); voice(S, { f: mtof(i % 2 ? 50 : 45), t: t + 0.42, dur: 0.16, type: 'triangle', v: 0.14, a: 0.004, lp: 600 }) }) },
  hora: (S) => { const N = [62, 64, 65, 68, 69, 68, 65, 64, 62]; N.forEach((m, i) => voice(S, { f: mtof(m + 12), t: 0.1 + i * 0.13, dur: 0.2, type: 'triangle', v: 0.09, a: 0.02, lp: 2600, vib: 4 })); [50, 57].forEach((m, i) => pluck(S, mtof(m), 0.1 + i * 0.52, 0.14, 0.3)); voice(S, { f: mtof(86), t: 2.1, dur: 1, partials: BELL, v: 0.07 }) },
  /** Défi d'allié (P3), pour les 4 catégories de suggestion. */
  defi: (S) => { [62, 66, 69, 74].forEach((m, i) => voice(S, { f: mtof(m), t: i * 0.1, dur: 0.3, type: 'triangle', v: 0.09, a: 0.02, lp: 2400, vib: 3 })); voice(S, { f: mtof(74), t: 0.45, dur: 0.8, type: 'triangle', v: 0.09, a: 0.02, lp: 2400, vib: 5 }); pluck(S, mtof(50), 0.45, 0.16, 0.3) },
} satisfies Record<string, Recipe>
export type SonId = keyof typeof SONS

/** Joue un son de la liste ; silencieux si « Sons » est coupé. */
export async function jouer(id: SonId, vibration?: number[]): Promise<void> {
  const S = await synthOut()
  if (S) { try { SONS[id](S) } catch { /* audio indisponible */ } }
  if (vibration) void buzz(vibration)
}

/** Son de « ravissement » des boutons Vocabulaire, Apprendre et Quiz du fil du jour (remplace le Verre chantant sur ces trois). */
export const emerveilFeedback = () => jouer('emerveil', BRAISE_VIBRATION)
