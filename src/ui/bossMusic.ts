// Musique de combat en boucle (v0.17) : Web Audio, aucun fichier. Suit l'interrupteur « Sons » du Profil.
import { db, DEFAULT_SETTINGS } from '../db/db'
import { degree, MUSICS, stepLength, type MusicId } from '../engine/boss-music'
import { midiToHz } from '../engine/sfx-motifs'
import { audioContext } from './sfx'

let timer: ReturnType<typeof setInterval> | undefined
let bus: GainNode | undefined
let playing: MusicId | undefined
let rage = false
let step = 0
let next = 0
let noise: AudioBuffer | undefined

const VOLUME = 0.32

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}
function osc(c: AudioContext, type: OscillatorType, f: number, t: number, d: number, v: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = f
  o.connect(g)
  g.connect(bus!)
  env(g, t, 0.006, v, d)
  o.start(t)
  o.stop(t + d + 0.06)
}
const tambal = (c: AudioContext, m: number, t: number, v = 0.22) => {
  const f = midiToHz(m)
  osc(c, 'triangle', f, t, 0.45, v)
  osc(c, 'triangle', f * 1.004, t, 0.4, v * 0.7)
  osc(c, 'sine', f * 2, t, 0.18, v * 0.35)
}
const brass = (c: AudioContext, m: number, t: number, dur: number, v = 0.16) => {
  const f = midiToHz(m)
  const lp = c.createBiquadFilter()
  const g = c.createGain()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(300, t)
  lp.frequency.linearRampToValueAtTime(1700, t + 0.08)
  lp.frequency.linearRampToValueAtTime(900, t + dur)
  lp.connect(g)
  g.connect(bus!)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(v, t + 0.04)
  g.gain.setValueAtTime(v, t + dur * 0.7)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  for (const k of [1, 1.006]) {
    const o = c.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = f * k
    o.connect(lp)
    o.start(t)
    o.stop(t + dur + 0.05)
  }
}
const drone = (c: AudioContext, m: number, t: number, dur: number, v = 0.07) => {
  const o = c.createOscillator()
  const lp = c.createBiquadFilter()
  const g = c.createGain()
  o.type = 'sawtooth'
  o.frequency.value = midiToHz(m)
  lp.type = 'lowpass'
  lp.frequency.value = 260
  o.connect(lp)
  lp.connect(g)
  g.connect(bus!)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(v, t + 0.2)
  g.gain.setValueAtTime(v, t + dur - 0.2)
  g.gain.linearRampToValueAtTime(0.0001, t + dur)
  o.start(t)
  o.stop(t + dur + 0.05)
}
function hit(c: AudioContext, t: number, kind: 'kick' | 'tom' | 'snare' | 'hat', v: number, f = 150) {
  if (kind === 'kick' || kind === 'tom') {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.setValueAtTime(kind === 'kick' ? 130 : f, t)
    o.frequency.exponentialRampToValueAtTime(kind === 'kick' ? 42 : f * 0.55, t + (kind === 'kick' ? 0.14 : 0.18))
    o.connect(g)
    g.connect(bus!)
    env(g, t, 0.003, v, 0.22)
    o.start(t)
    o.stop(t + 0.3)
    return
  }
  if (!noise) {
    noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const n = c.createBufferSource()
  const hp = c.createBiquadFilter()
  const g = c.createGain()
  n.buffer = noise
  hp.type = 'highpass'
  hp.frequency.value = kind === 'hat' ? 7000 : 2200
  n.connect(hp)
  hp.connect(g)
  g.connect(bus!)
  const len = kind === 'hat' ? 0.025 : 0.09
  env(g, t, 0.002, v, len)
  n.start(t)
  n.stop(t + len + 0.05)
}

function note(c: AudioContext, id: MusicId, i: number, t: number, s: number) {
  const m = MUSICS[id]
  const d = m.melody[i]
  if (id === 'apprendre') {
    if (d !== null) tambal(c, degree(d, 62), t)
    const bar = Math.floor(i / 16) % 4
    const root = [0, 0, 4, 0][bar]
    if (i % 4 === 0) osc(c, 'triangle', midiToHz(degree(root, 38)), t, s * 1.6, 0.3)
    if (i % 4 === 2) { tambal(c, degree(root + 2, 50), t, 0.08); tambal(c, degree(root + 4, 50), t, 0.08) }
    if (i % 8 === 4) hit(c, t, 'snare', 0.22)
    if (i % 2 === 0) hit(c, t, 'hat', 0.07)
  } else {
    if (d !== null) brass(c, degree(d, 50), t, s * 3.2)
    if (i % 16 === 0) { drone(c, 38, t, s * 16); drone(c, 45, t, s * 16, 0.05) }
    if (i % 8 === 0) hit(c, t, 'kick', 0.8)
    if (rage && i % 8 === 4) hit(c, t, 'kick', 0.5)
    if (i % 16 === 12 || (rage && i % 4 === 2)) hit(c, t, 'tom', 0.45, 150)
    if (i % 16 === 14) hit(c, t, 'tom', 0.45, 120)
    if (i % 4 === 2) hit(c, t, 'hat', 0.05)
  }
}

function tick() {
  const c = audioContext()
  if (!c || !playing) return
  const m = MUSICS[playing]
  const s = stepLength(playing, rage)
  if (next < c.currentTime) next = c.currentTime + 0.05
  while (next < c.currentTime + 0.12) {
    note(c, playing, step % m.steps, next, s)
    next += s
    step++
  }
}

/** Lance la musique du combat (sans effet si les sons sont coupés). */
export async function startBossMusic(id: MusicId): Promise<void> {
  stopBossMusic(0)
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.sounds) return
  const c = audioContext()
  if (!c) return
  bus = c.createGain()
  bus.gain.value = VOLUME
  bus.connect(c.destination)
  playing = id
  rage = false
  step = 0
  next = c.currentTime + 0.05
  tick()
  timer = setInterval(tick, 25)
}

/** Boss presque vaincu : le tempo du super boss monte. */
export function setBossRage(on: boolean) {
  rage = on
}

/** Baisse la musique pendant un son de réponse, puis la remonte. */
export function duckBossMusic(ms = 700) {
  const c = audioContext()
  if (!c || !bus) return
  const g = bus.gain
  g.cancelScheduledValues(c.currentTime)
  g.setTargetAtTime(VOLUME * 0.45, c.currentTime, 0.02)
  g.setTargetAtTime(VOLUME, c.currentTime + ms / 1000, 0.15)
}

/** Arrête la musique, en fondu (`fade` secondes). */
export function stopBossMusic(fade = 0.6) {
  if (timer) clearInterval(timer)
  timer = undefined
  playing = undefined
  const c = audioContext()
  const b = bus
  bus = undefined
  if (c && b) {
    b.gain.cancelScheduledValues(c.currentTime)
    b.gain.setTargetAtTime(0.0001, c.currentTime, Math.max(0.01, fade / 4))
    setTimeout(() => b.disconnect(), fade * 1000 + 600)
  }
}
