// Sons et vibrations (v0.11.1). Synthèse Web Audio sur le téléphone : aucun fichier, aucun appel réseau.
// Les sons suivent le volume multimédia d'Android (une app web ne peut pas lire le mode silencieux)
// et l'interrupteur « Sons » du Profil ; les vibrations suivent l'interrupteur « Vibrations ».
import { db, DEFAULT_SETTINGS } from '../db/db'
import { confetti, originOf } from './fx/confetti'
import { CRIS_NOTES } from './cosmetiques'
import { lookNow } from './look'
import { BRAISE_VIBRATION, GLASS_PARTIALS, pairVoice, verreChantant, verreTrophee, type BraiseSound, type GlassVoice } from '../engine/press-fx'
import { BASE_DECAY, BRASS_UNIT, CRIS, HAPTICS, MOTIFS, VIBRATIONS, VIBRATION_CRI, clacks, masterGain, midiToHz, motifDuration, type Motif, type Propulsion, type SfxEvent, type Timbre } from '../engine/sfx-motifs'

export type { SfxEvent }
export type { Haptic } from '../engine/sfx-motifs'
import type { Haptic } from '../engine/sfx-motifs'

/** Timbre retenu pour toute l'app. */
export const TIMBRE: Timbre = 'bois'
// Timbre porté (vestiaire, v0.12.5) : Bois par défaut, Țambal ou Clochette achetés en boutique.
let current: Timbre = TIMBRE
export function setTimbre(t: string | undefined) {
  current = t === 'tambal' || t === 'cloche' ? t : TIMBRE
}
const VOLUME = 0.55

/** Contexte audio partagé (musique de combat). */
export const audioContext = () => audio()

let ctx: AudioContext | undefined

/** App en arrière-plan : le son (musiques de mini-jeux et de boss comprises) est suspendu, puis repris au retour. */
let suspendedByUs = false
const enArrierePlan = () => typeof document !== 'undefined' && document.visibilityState === 'hidden'
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.visibilityState === 'hidden') {
      if (ctx.state === 'running') { suspendedByUs = true; void ctx.suspend() }
    } else if (suspendedByUs) {
      suspendedByUs = false
      void ctx.resume()
    }
  })
}
let master: GainNode | undefined
/** Fin du dernier son joué (horloge `performance.now()`), pour ne pas couvrir la voix roumaine. */
let busyUntil = 0

function audio(): AudioContext | undefined {
  const AC = typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined
  if (!AC) return undefined
  if (!ctx) {
    ctx = new AC()
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.ratio.value = 4
    master = ctx.createGain()
    master.gain.value = masterGain(VOLUME)
    master.connect(comp)
    comp.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') {
    // Jamais de son app cachée : il reprendra au retour.
    if (enArrierePlan()) suspendedByUs = true
    else void ctx.resume().catch(() => {})
  }
  return ctx
}

function envelope(g: GainNode, t: number, attack: number, peak: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function bois(c: AudioContext, out: AudioNode, f: number, t: number, v: number, len: number) {
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2800
  lp.connect(out)
  for (const [ratio, amp, decay] of [[1, 1, BASE_DECAY.bois * len], [3.98, 0.22, 0.07], [9.2, 0.05, 0.03]]) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = f * ratio
    o.connect(g)
    g.connect(lp)
    envelope(g, t, 0.004, v * amp, decay)
    o.start(t)
    o.stop(t + decay + 0.05)
  }
}

const ksCache = new Map<number, AudioBuffer>()
function tambal(c: AudioContext, out: AudioNode, f: number, t: number, v: number, len: number) {
  const key = Math.round(f)
  let buf = ksCache.get(key)
  if (!buf) {
    // Corde pincée (Karplus-Strong), deux cordes légèrement désaccordées comme au țambal.
    const sr = c.sampleRate
    const n = Math.floor(sr * 1.1)
    buf = c.createBuffer(1, n, sr)
    const d = buf.getChannelData(0)
    for (const [ff, amp] of [[f, 1], [f * 1.003, 0.8]]) {
      const N = Math.max(2, Math.round(sr / ff))
      const ring = new Float32Array(N).map(() => (Math.random() * 2 - 1) * 0.5)
      for (let i = 0, p = 0; i < n; i++, p = (p + 1) % N) {
        const cur = ring[p]
        ring[p] = 0.4985 * (cur + ring[(p + 1) % N]) * 0.997
        d[i] += cur * amp * 0.6
      }
    }
    ksCache.set(key, buf)
  }
  const s = c.createBufferSource()
  s.buffer = buf
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = Math.min(3200, f * 5)
  const g = c.createGain()
  const dur = Math.min(1.05, BASE_DECAY.tambal * len)
  g.gain.setValueAtTime(v * 0.9, t)
  g.gain.setValueAtTime(v * 0.9, t + dur * 0.4)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(lp)
  lp.connect(g)
  g.connect(out)
  s.start(t)
  s.stop(t + dur + 0.02)
}

function cloche(c: AudioContext, out: AudioNode, f: number, t: number, v: number, len: number) {
  const car = c.createOscillator()
  const mod = c.createOscillator()
  const mg = c.createGain()
  const g = c.createGain()
  car.frequency.value = f
  mod.frequency.value = f * 3.5
  mg.gain.setValueAtTime(f * 1.2, t)
  mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.4)
  mod.connect(mg)
  mg.connect(car.frequency)
  car.connect(g)
  g.connect(out)
  const d = BASE_DECAY.cloche * len
  envelope(g, t, 0.003, v * 0.22, d)
  for (const o of [car, mod]) {
    o.start(t)
    o.stop(t + d + 0.05)
  }
}

/** Cuivres : deux dents de scie légèrement désaccordées, filtre qui s'ouvre sur l'attaque. */
function cuivre(c: AudioContext, out: AudioNode, f: number, t: number, v: number, len: number) {
  const d = BRASS_UNIT * len
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(f * 1.2, t)
  lp.frequency.exponentialRampToValueAtTime(f * 5, t + 0.06)
  lp.frequency.exponentialRampToValueAtTime(f * 2, t + d)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(Math.max(0.0002, v * 0.28), t + 0.03)
  g.gain.setValueAtTime(Math.max(0.0002, v * 0.25), t + d * 0.75)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  lp.connect(g)
  g.connect(out)
  for (const k of [1, 1.004]) {
    const o = c.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = f * k
    o.connect(lp)
    o.start(t)
    o.stop(t + d + 0.05)
  }
}

/** Tambour grave : une sinusoïde qui plonge. */
function tambour(c: AudioContext, out: AudioNode, midi: number, t: number, v: number, len: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.frequency.setValueAtTime(midiToHz(midi + 12), t)
  o.frequency.exponentialRampToValueAtTime(midiToHz(midi), t + 0.12)
  o.connect(g)
  g.connect(out)
  envelope(g, t, 0.003, v * 0.8, len)
  o.start(t)
  o.stop(t + len + 0.05)
}

/** Souffle d'air : bruit dans un filtre dont la hauteur glisse ; il enfle puis retombe. */
function souffle(c: AudioContext, out: AudioNode, t: number, len: number, de: number, a: number, v: number) {
  const n = bruitBlanc(c)
  n.loop = true
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.4
  bp.frequency.setValueAtTime(de, t)
  bp.frequency.exponentialRampToValueAtTime(a, t + len)
  const g = c.createGain()
  n.connect(bp)
  bp.connect(g)
  g.connect(out)
  envelope(g, t, len * 0.45, v, len * 0.55)
  n.start(t)
  n.stop(t + len + 0.05)
}

/** Note glissée (sifflement, « pop », « boing ») : un triangle dont la hauteur va d'une note à l'autre. */
function glisse(c: AudioContext, out: AudioNode, t: number, len: number, de: number, a: number, v: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(midiToHz(de), t)
  o.frequency.exponentialRampToValueAtTime(midiToHz(a), t + len)
  o.connect(g)
  g.connect(out)
  envelope(g, t, 0.008, v * 0.6, len)
  o.start(t)
  o.stop(t + len + 0.05)
}

const VOICES = { bois, tambal, cloche }

/**
 * Tente de démarrer l'audio et dit s'il tourne. Sans geste de l'utilisateur, Chrome ne l'autorise que pour
 * une app installée sur l'écran d'accueil : ailleurs, on attend au plus `ms` puis on renonce.
 */
export async function unlockAudio(ms = 300): Promise<boolean> {
  const c = audio()
  if (!c) return false
  if (c.state !== 'running') {
    if (enArrierePlan()) return false
    try {
      await Promise.race([c.resume(), new Promise((r) => setTimeout(r, ms))])
    } catch {
      // Refusé : on reste silencieux.
    }
  }
  return c.state === 'running'
}

/** Joue le motif d'un événement, sans lire les réglages (page d'essai, tests). */
export function playMotif(ev: SfxEvent, timbre: Timbre = current): boolean {
  if (!jouer(MOTIFS[ev], timbre)) return false
  busyUntil = performance.now() + motifDuration(ev, timbre) * 1000
  return true
}

/** Programme toutes les notes d'un motif, vers la sortie générale ou vers `sortie`. */
function jouer(motif: Motif, timbre: Timbre, sortie?: AudioNode): boolean {
  const c = audio()
  if (!c || !master) return false
  const t = c.currentTime + 0.02
  let out: AudioNode = sortie ?? master
  if (motif.gain && motif.gain !== 1) {
    const bus = c.createGain()
    bus.gain.value = motif.gain
    bus.connect(out)
    out = bus
  }
  for (const [n, at, vel, len = 1] of motif.notes) {
    const note = timbre === 'tambal' && n > 90 ? n - 12 : n
    VOICES[timbre](c, out, midiToHz(note), t + at, vel, len)
    if (motif.octave) VOICES[timbre](c, out, midiToHz(note + 12), t + at, vel * motif.octave, len * 0.8)
    if (motif.frost && timbre !== 'cloche') cloche(c, out, midiToHz(note + 12), t + at + 0.01, vel * 0.35, len * 0.6)
  }
  for (const [n, at, vel, len = 1] of motif.bells ?? []) cloche(c, out, midiToHz(n), t + at, vel, len)
  for (const [n, at, vel, len = 1] of motif.tambal ?? []) tambal(c, out, midiToHz(n), t + at, vel, len)
  for (const [n, at, vel, len = 1] of motif.brass ?? []) cuivre(c, out, midiToHz(n), t + at, vel, len)
  for (const [n, at, vel, len] of motif.drums ?? []) tambour(c, out, n, t + at, vel, len)
  for (const p of motif.propulsion ?? []) propulsion(c, out, t + p.at, p)
  for (const at of motif.papier ?? []) froissement(c, out, t + at)
  for (const [at, len, de, a, vel] of motif.souffles ?? []) souffle(c, out, t + at, len, de, a, vel)
  for (const [at, len, de, a, vel] of motif.glisses ?? []) glisse(c, out, t + at, len, de, a, vel)
  for (const [at, f, v] of clacks(motif.rafales ?? [])) clack(c, out, t + at, v * 0.75, f)
  return true
}

/**
 * Son de victoire ou d'échec parfois très faible (retour de Léo, 2026-12-12) : sur Android, tant que la voix
 * roumaine parle, le système baisse (« duck ») le son des autres lectures, dont le nôtre. Avant un son de réponse
 * ou de fin, on coupe la voix encore en cours et on laisse au système le temps de rendre le volume.
 */
const LOUD: ReadonlySet<SfxEvent> = new Set(['juste', 'excellent', 'faux', 'presque', 'combo', 'objectif', 'fin', 'victoire', 'echec', 'etape', 'coffre', 'encouragement', 'serie', 'butin', 'dragon', 'plein', 'rare', 'etoile'])
export const DUCK_RELEASE_MS = 160
async function releaseSpeech(ev: SfxEvent): Promise<void> {
  if (!LOUD.has(ev) || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const sp = window.speechSynthesis
  if (!sp.speaking && !sp.pending) return
  sp.cancel()
  await new Promise((r) => setTimeout(r, DUCK_RELEASE_MS))
}

/** Joue un motif (celui d'un événement, ou un motif propre à une scène) qu'on peut interrompre : renvoie de quoi le faire taire. */
export async function motifCoupable(son: SfxEvent | Motif): Promise<() => void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const c = audio()
  if (!s.sounds || !c || !master) return () => {}
  const bus = c.createGain()
  bus.connect(master)
  try {
    if (typeof son === 'string') {
      jouer(MOTIFS[son], current, bus)
      busyUntil = performance.now() + motifDuration(son, current) * 1000
    } else {
      jouer(son, current, bus)
    }
  } catch {
    // Audio indisponible : on reste silencieux.
  }
  return () => bus.gain.setTargetAtTime(0, c.currentTime, 0.04)
}

/** Retour d'un événement : son et vibration, chacun selon son interrupteur. */
export async function feedback(ev: SfxEvent): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  // Un palier (combo, objectif) suit le son de la réponse au lieu de le recouvrir.
  if (ev === 'combo' || ev === 'objectif' || ev === 'fin') await afterSfx()
  await releaseSpeech(ev)
  if (s.sounds) {
    try {
      playMotif(ev)
    } catch {
      // Audio indisponible : on reste silencieux.
    }
  }
  const pattern = VIBRATIONS[ev]
  if (s.vibrations && pattern && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(pattern)
    } catch {
      // Vibration refusée par le navigateur.
    }
  }
}

let noiseBuf: AudioBuffer | undefined
/** Une source de bruit blanc (tampon partagé). */
function bruitBlanc(c: AudioContext): AudioBufferSourceNode {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const n = c.createBufferSource()
  n.buffer = noiseBuf
  return n
}

/** Souffle de réacteur : bruit en boucle, filtre passe-bas qui monte, ronflement (modulation rapide) qui s'amplifie puis coupe net. */
function propulsion(c: AudioContext, out: AudioNode, t: number, p: Propulsion) {
  const n = bruitBlanc(c)
  n.loop = true
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.Q.value = 1.4
  lp.frequency.setValueAtTime(p.de, t)
  lp.frequency.exponentialRampToValueAtTime(p.a, t + p.len)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(p.vel * 0.35, t + Math.min(0.12, p.len / 3))
  g.gain.exponentialRampToValueAtTime(p.vel, t + p.len)
  g.gain.setTargetAtTime(0, t + p.len, 0.02)
  // Crépitement de la flamme : la sortie « tremble » environ 30 fois par seconde.
  const trem = c.createGain()
  trem.gain.value = 0.7
  const lfo = c.createOscillator()
  lfo.frequency.value = 31
  const profondeur = c.createGain()
  profondeur.gain.value = 0.3
  lfo.connect(profondeur)
  profondeur.connect(trem.gain)
  n.connect(lp)
  lp.connect(trem)
  trem.connect(g)
  g.connect(out)
  n.start(t)
  lfo.start(t)
  n.stop(t + p.len + 0.15)
  lfo.stop(t + p.len + 0.15)
}

/** Un pli de papier : bruit filtré qui s'assourdit en un dixième de seconde. */
function froissement(c: AudioContext, out: AudioNode, t: number) {
  const n = bruitBlanc(c)
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.2
  bp.frequency.setValueAtTime(3200, t)
  bp.frequency.exponentialRampToValueAtTime(1800, t + 0.12)
  const g = c.createGain()
  n.connect(bp)
  bp.connect(g)
  g.connect(out)
  envelope(g, t, 0.02, 0.1, 0.12)
  n.start(t)
  n.stop(t + 0.17)
}

/** Un claquement de bec : bruit très court filtré, plus un petit « toc » boisé. */
function clack(c: AudioContext, out: AudioNode, t: number, v: number, f: number) {
  const n = bruitBlanc(c)
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = f
  bp.Q.value = 6
  const g = c.createGain()
  n.connect(bp)
  bp.connect(g)
  g.connect(out)
  envelope(g, t, 0.001, v * 1.6, 0.025)
  n.start(t)
  n.stop(t + 0.06)
  const o = c.createOscillator()
  const og = c.createGain()
  o.frequency.setValueAtTime(f * 0.42, t)
  o.frequency.exponentialRampToValueAtTime(f * 0.3, t + 0.03)
  o.connect(og)
  og.connect(out)
  envelope(og, t, 0.001, v * 0.5, 0.03)
  o.start(t)
  o.stop(t + 0.06)
}

let criIndex = 0
/** Barza claque du bec quand on la touche : le cri suivant de la série, en boucle, et une petite vibration. */
export async function cri(apercu?: string): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const serie = CRIS[criIndex]
  criIndex = (criIndex + 1) % CRIS.length
  if (s.sounds) {
    try {
      const c = audio()
      if (c && master) {
        const t = c.currentTime + 0.02
        const achete = apercu ?? lookNow().cri
        if (achete === 'fluier' || achete === 'trille') {
          // Cris sifflés de la boutique (lot 20) : petites notes pures, avec un léger vibrato.
          for (const [midi, at, len] of CRIS_NOTES[achete]) {
            const o = c.createOscillator()
            const g = c.createGain()
            o.type = 'sine'
            o.frequency.setValueAtTime(midiToHz(midi), t + at)
            o.connect(g)
            g.connect(master)
            envelope(g, t + at, 0.01, 0.35, len)
            o.start(t + at)
            o.stop(t + at + len + 0.05)
          }
        } else if (achete === 'rafale') {
          // Grande rafale : le long cri suivi de son écho, plus grave.
          for (const [at, f, v] of clacks([{ at: 0, n: 22, rate: 14, f: 1800, accel: 0.97 }, { at: 1.5, n: 8, rate: 12, f: 1300 }])) clack(c, master, t + at, v * 0.6, f)
        } else {
          for (const [at, f, v] of clacks(serie)) clack(c, master, t + at, v * 0.6, f)
        }
      }
    } catch {
      // Audio indisponible.
    }
  }
  if (s.vibrations && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(VIBRATION_CRI)
    } catch {
      // Vibration refusée.
    }
  }
}

/** Vibration seule (cœur perdu, boss touché, chrono, tic), selon l'interrupteur « Vibrations ». */
export async function haptic(h: Haptic): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.vibrations || typeof navigator === 'undefined' || !navigator.vibrate) return
  try {
    navigator.vibrate(HAPTICS[h])
  } catch {
    // Vibration refusée.
  }
}

/** Retour d'une réponse notée. Une bonne réponse « Excellent » (série) a son propre son, plus long. */
/** « Excellent » : confettis lancés depuis le bouton touché (Valider), en même temps que le son. */
export function answerFeedback(v: 'juste' | 'presque' | 'faux', tone?: string): Promise<void> {
  const excellent = v === 'juste' && tone === 'excellent'
  if (excellent && typeof document !== 'undefined') {
    const el = document.activeElement
    confetti(originOf(el instanceof HTMLButtonElement ? el : undefined))
  }
  return feedback(excellent ? 'excellent' : v)
}

/** Attend la fin du son en cours (la voix roumaine ne le recouvre jamais). */
export function afterSfx(): Promise<void> {
  const wait = busyUntil - performance.now()
  return wait > 0 ? new Promise((r) => setTimeout(r, Math.min(wait, 1200))) : Promise.resolve()
}


// ————— Son des boutons Braise : « Verre chantant » (choix de Léo, 2026-12-18) —————
let glassVerb: ConvolverNode | undefined
/** Petite réverbération de pièce, générée une fois (aucun fichier). */
function verb(c: AudioContext): ConvolverNode {
  if (glassVerb) return glassVerb
  const n = Math.floor(c.sampleRate * 1.6)
  const b = c.createBuffer(2, n, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2)
  }
  glassVerb = c.createConvolver()
  glassVerb.buffer = b
  const g = c.createGain()
  g.gain.value = 0.28
  glassVerb.connect(g)
  g.connect(master!)
  return glassVerb
}

/** Joue des voix de verre (partiels + petite réverbération), si l'audio est disponible. */
function playGlass(voices: GlassVoice[], vol = 0.3): void {
  try {
    const c = audio()
    if (!c || !master) return
    const rv = verb(c)
    const now = c.currentTime + 0.01
    for (const v of voices) {
      const t = now + v.at
      const g = c.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(vol * v.v, t + v.attack)
      g.gain.exponentialRampToValueAtTime(0.0001, t + v.attack + v.dur)
      g.connect(master)
      g.connect(rv)
      for (const [ratio, amp] of GLASS_PARTIALS) {
        const o = c.createOscillator()
        const og = c.createGain()
        o.frequency.value = midiToHz(v.midi) * ratio
        if (v.detune) o.detune.value = v.detune
        og.gain.value = amp
        o.connect(og)
        og.connect(g)
        o.start(t)
        o.stop(t + v.attack + v.dur + 0.1)
      }
    }
  } catch {
    // Audio indisponible : on reste silencieux.
  }
}

/** Toucher d'un bouton Braise : Verre chantant (leçon ou récompense) et vibration courte, selon les interrupteurs. */
export async function braiseFeedback(kind: BraiseSound): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (s.sounds) playGlass(verreChantant(kind))
  if (s.vibrations && typeof navigator !== 'undefined' && navigator.vibrate) {
    try { navigator.vibrate(BRAISE_VIBRATION) } catch { /* vibration refusée */ }
  }
}

/** Paire trouvée (Associe les paires, Hora) : une note de verre discrète, plus haute à chaque paire, et le petit tic de vibration. */
export async function pairFeedback(k: number): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  await releaseSpeech('paire')
  if (s.sounds) playGlass(pairVoice(k), 0.16)
  const pattern = VIBRATIONS.paire
  if (s.vibrations && pattern && typeof navigator !== 'undefined' && navigator.vibrate) {
    try { navigator.vibrate(pattern) } catch { /* vibration refusée */ }
  }
}

/** Montée de palier d'un trophée (v0.47) : Verre chantant, une note de plus par palier ; vibration courte. */
export async function tropheeFeedback(palier: 1 | 2 | 3): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (s.sounds) playGlass(verreTrophee(palier), 0.26)
  if (s.vibrations && typeof navigator !== 'undefined' && navigator.vibrate) {
    try { navigator.vibrate(palier === 3 ? [30, 40, 60] : [30]) } catch { /* vibration refusée */ }
  }
}

// ————— Sons de synthèse de l'accueil, des pages cœur et des suggestions (v0.45) —————
/** Sorties audio (direct + réverbération) pour les sons de ui/accueil/sons.ts ; rien si l'interrupteur « Sons » est coupé. */
export async function synthOut(): Promise<{ c: AudioContext; out: AudioNode; rv: AudioNode } | undefined> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.sounds) return undefined
  try {
    const c = audio()
    if (!c || !master) return undefined
    return { c, out: master, rv: verb(c) }
  } catch {
    return undefined
  }
}

/** Vibration d'un motif libre, selon l'interrupteur « Vibrations ». */
export async function buzz(pattern: number[]): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.vibrations || typeof navigator === 'undefined' || !navigator.vibrate) return
  try { navigator.vibrate(pattern) } catch { /* vibration refusée */ }
}
