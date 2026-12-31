// Musique des mini-jeux (v0.33) : Web Audio, aucun fichier. Chill hop en session, hora pour le Jeu du jour.
// Coupée par « Sons » ou « Musique des mini-jeux » (Réglages), baisse pendant la voix roumaine, s'arrête avec l'écran.
import { onDestroy, onMount } from 'svelte'
import { db, DEFAULT_SETTINGS } from '../db/db'
import { clampMusicVolume, LOOP_STEPS, MINI_TRACKS, miniStep, type MiniEv, type MiniMusicId } from '../engine/mini-music'
import { midiToHz } from '../engine/sfx-motifs'
import { audioContext } from './sfx'
import { speechHooks } from './speech'

const VOLUME = 0.5
const LOOKAHEAD = 0.25

let timer: ReturnType<typeof setInterval> | undefined
let stopTimer: ReturnType<typeof setTimeout> | undefined
let playing: MiniMusicId | undefined
let bus: GainNode | undefined
let tone: BiquadFilterNode | undefined
let duck: GainNode | undefined
let master: GainNode | undefined
let rev: GainNode | undefined
let noise: AudioBuffer | undefined
let step = 0
let next = 0
let starting = false
const ks = new Map<number, AudioBuffer>()
let wantDuck = false

function setup(c: AudioContext) {
  if (duck) return
  master = c.createGain()
  master.connect(c.destination)
  duck = c.createGain()
  duck.connect(master)
  const len = Math.floor(c.sampleRate * 1.8)
  const ir = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6)
  }
  const conv = c.createConvolver()
  conv.buffer = ir
  rev = c.createGain()
  rev.gain.value = 0.28
  rev.connect(conv)
  conv.connect(duck)
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const nd = noise.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
}

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}
function osc(c: AudioContext, type: OscillatorType, f: number, t: number, dur: number, peak: number, a = 0.005) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = f
  env(g, t, a, peak, dur)
  o.connect(g)
  g.connect(bus!)
  o.start(t)
  o.stop(t + a + dur + 0.05)
}
function nz(c: AudioContext, t: number, dur: number, type: BiquadFilterType, f: number, peak: number) {
  const s = c.createBufferSource()
  const fl = c.createBiquadFilter()
  const g = c.createGain()
  s.buffer = noise!
  fl.type = type
  fl.frequency.value = f
  env(g, t, 0.002, peak, dur)
  s.connect(fl)
  fl.connect(g)
  g.connect(bus!)
  s.start(t, Math.random() * 1.5)
  s.stop(t + dur + 0.05)
}
function fm(c: AudioContext, f: number, ratio: number, index: number, t: number, peak: number, d: number) {
  const car = c.createOscillator()
  const g = c.createGain()
  const mod = c.createOscillator()
  const mg = c.createGain()
  car.frequency.value = f
  mod.frequency.value = f * ratio
  mg.gain.setValueAtTime(f * index, t)
  mg.gain.exponentialRampToValueAtTime(Math.max(1, f * index * 0.05), t + d * 0.7)
  env(g, t, 0.004, peak, d)
  mod.connect(mg)
  mg.connect(car.frequency)
  car.connect(g)
  g.connect(bus!)
  g.connect(rev!)
  car.start(t)
  mod.start(t)
  car.stop(t + d + 0.1)
  mod.stop(t + d + 0.1)
}
function karplus(c: AudioContext, m: number) {
  const hit = ks.get(m)
  if (hit) return hit
  const sr = c.sampleRate
  const n = Math.max(2, Math.round(sr / midiToHz(m)))
  const len = Math.floor(sr * 1.8)
  const b = c.createBuffer(1, len, sr)
  const d = b.getChannelData(0)
  const r = new Float32Array(n)
  for (let i = 0; i < n; i++) r[i] = Math.random() * 2 - 1
  for (let i = 1; i < n; i++) r[i] = (r[i] + r[i - 1]) / 2
  let p = 0
  for (let i = 0; i < len; i++) {
    d[i] = r[p]
    const q = (p + 1) % n
    r[p] = 0.5 * (r[p] + r[q]) * 0.9985
    p = q
  }
  ks.set(m, b)
  return b
}

function play(c: AudioContext, e: MiniEv, t: number, spd: number) {
  const dur = e.sec ?? (e.steps ?? 2) * spd
  switch (e.k) {
    case 'bois':
      osc(c, 'sine', midiToHz(e.m!), t, dur, 0.5 * e.v)
      osc(c, 'sine', midiToHz(e.m!) * 3.9, t, dur * 0.25, 0.16 * e.v)
      break
    case 'cloche': fm(c, midiToHz(e.m!), 3.5, 1.6, t, 0.35 * e.v, e.sec ?? 1.2); break
    case 'rhodes':
      fm(c, midiToHz(e.m!), 1, 0.9, t, 0.3 * e.v, e.sec ?? 1.4)
      osc(c, 'sine', midiToHz(e.m!) * 4, t, 0.12, 0.03 * e.v)
      break
    case 'pluck': {
      const s = c.createBufferSource()
      const g = c.createGain()
      s.buffer = karplus(c, e.m!)
      g.gain.setValueAtTime(0.55 * e.v, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5 * (e.sec ?? 1))
      s.connect(g)
      g.connect(bus!)
      g.connect(rev!)
      s.start(t)
      s.stop(t + 1.6)
      break
    }
    case 'pad':
      for (const m of e.ns!) {
        for (const dt of [-6, 6]) {
          const o = c.createOscillator()
          const g = c.createGain()
          const peak = e.v / e.ns!.length
          o.type = 'triangle'
          o.frequency.value = midiToHz(m)
          o.detune.value = dt
          g.gain.setValueAtTime(0.0001, t)
          g.gain.linearRampToValueAtTime(peak, t + 0.5)
          g.gain.setValueAtTime(peak, t + dur - 0.6)
          g.gain.linearRampToValueAtTime(0.0001, t + dur)
          o.connect(g)
          g.connect(bus!)
          g.connect(rev!)
          o.start(t)
          o.stop(t + dur + 0.05)
        }
      }
      break
    case 'bass':
      osc(c, 'sine', midiToHz(e.m!), t, dur, 0.7 * e.v, 0.01)
      osc(c, 'triangle', midiToHz(e.m!), t, dur * 0.6, 0.2 * e.v, 0.01)
      break
    case 'kick': {
      const o = c.createOscillator()
      const g = c.createGain()
      o.frequency.setValueAtTime(130, t)
      o.frequency.exponentialRampToValueAtTime(48, t + 0.12)
      env(g, t, 0.003, 0.9 * e.v, 0.2)
      o.connect(g)
      g.connect(bus!)
      o.start(t)
      o.stop(t + 0.3)
      break
    }
    case 'hat': nz(c, t, 0.05, 'highpass', 7500, 0.18 * e.v); break
    case 'shaker': nz(c, t, 0.07, 'bandpass', 5200, 0.2 * e.v); break
    case 'rim': nz(c, t, 0.07, 'bandpass', 1900, 0.45 * e.v); osc(c, 'sine', 420, t, 0.06, 0.2 * e.v); break
    case 'snare': nz(c, t, 0.14, 'bandpass', 2400, 0.5 * e.v); osc(c, 'triangle', 190, t, 0.09, 0.25 * e.v); break
  }
}

function tick() {
  const c = audioContext()
  if (!c || !playing || !bus) return
  const tr = MINI_TRACKS[playing]
  const spd = miniStep(playing)
  if (next < c.currentTime) next = c.currentTime + 0.05
  while (next < c.currentTime + LOOKAHEAD) {
    const t = next + (step % 2 === 1 ? tr.swing * spd : 0)
    for (const e of tr.events(step % LOOP_STEPS)) play(c, e, t, spd)
    if (tr.crackle && Math.random() < 0.14) nz(c, t + Math.random() * spd, 0.004, 'highpass', 3000, 0.09 + Math.random() * 0.1)
    next += spd
    step++
  }
}

/** Lance la musique (sans effet si elle est coupée dans les réglages). Même piste déjà en cours : elle continue. */
export async function startMiniMusic(id: MiniMusicId): Promise<void> {
  if (stopTimer) { clearTimeout(stopTimer); stopTimer = undefined }
  if (playing === id || starting) return
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.sounds || s.music === false) return
  const c = audioContext()
  if (!c) return
  starting = true
  try {
    if (playing) stopNow(0.3)
    setup(c)
    master!.gain.value = VOLUME * clampMusicVolume(s.musicVolume)
    duck!.gain.value = wantDuck ? 0.25 : 1
    bus = c.createGain()
    tone = c.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = MINI_TRACKS[id].tone
    bus.connect(tone)
    tone.connect(duck!)
    tone.connect(rev!)
    bus.gain.setValueAtTime(0, c.currentTime)
    bus.gain.linearRampToValueAtTime(1, c.currentTime + 0.6)
    playing = id
    step = 0
    next = c.currentTime + 0.15
    tick()
    timer = setInterval(tick, 25)
  } finally {
    starting = false
  }
}

function stopNow(fade: number) {
  if (timer) clearInterval(timer)
  timer = undefined
  playing = undefined
  const c = audioContext()
  const b = bus
  const tn = tone
  bus = undefined
  tone = undefined
  if (c && b) {
    b.gain.cancelScheduledValues(c.currentTime)
    b.gain.setValueAtTime(b.gain.value, c.currentTime)
    b.gain.linearRampToValueAtTime(0, c.currentTime + fade)
    setTimeout(() => { try { b.disconnect(); tn?.disconnect() } catch { /* déjà détaché */ } }, fade * 1000 + 2500)
  }
}

/** Arrête la musique en fondu. Léger délai : si l'écran suivant relance la même piste, elle ne coupe pas. */
export function stopMiniMusic(fade = 0.5) {
  if (stopTimer) clearTimeout(stopTimer)
  stopTimer = setTimeout(() => { stopTimer = undefined; stopNow(fade) }, 400)
}

/** Baisse (pendant la voix roumaine) ou remonte la musique. */
function setDuck(on: boolean) {
  wantDuck = on
  const c = audioContext()
  if (!c || !duck) return
  duck.gain.cancelScheduledValues(c.currentTime)
  duck.gain.setValueAtTime(duck.gain.value, c.currentTime)
  duck.gain.linearRampToValueAtTime(on ? 0.25 : 1, c.currentTime + (on ? 0.25 : 1))
}
speechHooks.start = () => setDuck(true)
speechHooks.end = () => setDuck(false)

/** À appeler à l'initialisation d'un écran de mini-jeu : la musique dure autant que l'écran. */
/** Délai avant la musique : la page s'affiche d'abord, la synthèse (réverbération, boucle) ne bloque pas l'entrée. */
const DELAI_MUSIQUE = 450

export function useMiniMusic(id: MiniMusicId) {
  let t: ReturnType<typeof setTimeout> | undefined
  onMount(() => { t = setTimeout(() => void startMiniMusic(id), DELAI_MUSIQUE) })
  onDestroy(() => { clearTimeout(t); stopMiniMusic() })
}
