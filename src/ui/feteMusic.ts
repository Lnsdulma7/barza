// Musique de la page de fête (v0.36) : Web Audio, aucun fichier. Jouée une fois au toucher de l'enveloppe,
// suit « Sons », « Musique » et son volume (Réglages) ; s'arrête en quittant la page ou quand l'app passe en arrière-plan.
import { db, DEFAULT_SETTINGS } from '../db/db'
import type { FeteMusique } from '../engine/fete-jour'
import { FETE_TRACKS, type FeteNote } from '../engine/fete-music'
import { clampMusicVolume } from '../engine/mini-music'
import { midiToHz } from '../engine/sfx-motifs'
import { audioContext } from './sfx'

const VOLUME = 0.55
let out: GainNode | undefined
let nodes: AudioScheduledSourceNode[] = []
let noise: AudioBuffer | undefined

function keep<T extends AudioScheduledSourceNode>(n: T): T { nodes.push(n); return n }

function osc(c: AudioContext, type: OscillatorType, f: number, t: number, dur: number, dest: AudioNode, det = 0) {
  const o = keep(c.createOscillator())
  o.type = type
  o.frequency.value = f
  o.detune.value = det
  o.connect(dest)
  o.start(t)
  o.stop(t + dur + 0.6)
  return o
}
function env(g: GainNode, t: number, a: number, d: number, v: number, rel = 0.08) {
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(v, t + a)
  g.gain.setTargetAtTime(v * 0.6, t + a, d * 0.4)
  g.gain.setTargetAtTime(0, t + d, rel)
}
function vibrato(c: AudioContext, o: OscillatorNode, t: number, d: number, rate: number, depth: number) {
  const l = keep(c.createOscillator())
  const lg = c.createGain()
  l.frequency.value = rate
  lg.gain.value = depth
  l.connect(lg)
  lg.connect(o.detune)
  l.start(t)
  l.stop(t + d + 0.4)
}

function note(c: AudioContext, [k, m, t, d, v]: FeteNote) {
  const g = c.createGain()
  g.connect(out!)
  const f = midiToHz(m)
  switch (k) {
    case 'brass': {
      const lp = c.createBiquadFilter()
      lp.type = 'lowpass'; lp.Q.value = 2
      lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.05); lp.frequency.setTargetAtTime(1300, t + 0.06, 0.15)
      lp.connect(g); osc(c, 'sawtooth', f, t, d, lp, -6); osc(c, 'sawtooth', f, t, d, lp, 6); env(g, t, 0.025, d, v * 0.32)
      break
    }
    case 'clar': {
      const lp = c.createBiquadFilter()
      lp.type = 'lowpass'; lp.frequency.value = 2000; lp.connect(g)
      vibrato(c, osc(c, 'square', f, t, d, lp), t, d, 5.5, 6); env(g, t, 0.015, d, v * 0.2, 0.04)
      break
    }
    case 'bell': {
      for (const [r, a] of [[1, 1], [2.76, 0.4], [5.4, 0.18]]) { const gg = c.createGain(); gg.gain.value = a; gg.connect(g); osc(c, 'sine', f * r, t, d + 1, gg) }
      g.gain.setValueAtTime(v * 0.38, t); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.9)
      break
    }
    case 'pluck': osc(c, 'triangle', f, t, 0.6, g, -4); osc(c, 'triangle', f, t, 0.6, g, 5); g.gain.setValueAtTime(v * 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45); break
    case 'bass': osc(c, 'triangle', f, t, d, g); env(g, t, 0.01, d, v * 0.55, 0.05); break
    case 'pad': {
      const lp = c.createBiquadFilter()
      lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g)
      osc(c, 'sawtooth', f, t, d, lp, -8); osc(c, 'sine', f, t, d, lp); env(g, t, 0.2, d, v * 0.12, 0.3)
      break
    }
    case 'kick': {
      const o = osc(c, 'sine', 140, t, 0.3, g)
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12)
      g.gain.setValueAtTime(v * 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
      break
    }
    case 'snare': case 'jingle': {
      const n = keep(c.createBufferSource())
      n.buffer = noise!
      const fl = c.createBiquadFilter()
      fl.type = k === 'snare' ? 'bandpass' : 'highpass'
      fl.frequency.value = k === 'snare' ? 1800 : 9000
      n.connect(fl); fl.connect(g); n.start(t, Math.random()); n.stop(t + 0.3)
      g.gain.setValueAtTime(v * (k === 'snare' ? 0.5 : 0.25), t); g.gain.exponentialRampToValueAtTime(0.001, t + (k === 'snare' ? 0.14 : 0.09))
      break
    }
  }
}

/** Joue la musique de fête une fois (rien si le son ou la musique sont coupés). */
export async function playFeteMusic(id: FeteMusique): Promise<void> {
  stopFeteMusic()
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.sounds || s.music === false) return
  const c = audioContext()
  if (!c) return
  if (c.state === 'suspended') { try { await c.resume() } catch { return } }
  if (!noise) {
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  out = c.createGain()
  out.gain.value = VOLUME * clampMusicVolume(s.musicVolume) / 0.35 * 0.6
  out.connect(c.destination)
  const tr = FETE_TRACKS[id]
  const sec = 60 / tr.bpm
  const t0 = c.currentTime + 0.06
  for (const [k, m, b, d, v] of tr.notes()) note(c, [k, m, t0 + b * sec, d * sec, v])
}

export function stopFeteMusic() {
  const c = audioContext()
  if (out && c) {
    const o = out
    o.gain.setTargetAtTime(0, c.currentTime, 0.08)
    setTimeout(() => o.disconnect(), 400)
  }
  const ns = nodes
  nodes = []
  setTimeout(() => ns.forEach((n) => { try { n.stop() } catch { /* déjà arrêté */ } }), 400)
  out = undefined
}
