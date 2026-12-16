// Musiques des mini-jeux (v0.33, VALIDÉES par Léo le 2026-12-16) : « Chill hop de la veillée » au début de la session,
// « Hora du marché » pour le Jeu du jour et les jeux bonus. Générées en Web Audio (aucun fichier audio).
// Pur : chaque pas de la boucle (8 mesures de 16 doubles croches) donne la liste des sons à jouer ; ui/miniMusic.ts les joue.

export type MiniMusicId = 'hop' | 'hora'
export type VoiceKind = 'bois' | 'cloche' | 'rhodes' | 'pluck' | 'pad' | 'bass' | 'kick' | 'hat' | 'shaker' | 'rim' | 'snare'

/** Un son : `m` note MIDI (ou `ns` pour un accord), `v` vélocité, `steps` durée en doubles croches, `sec` durée en secondes. */
export interface MiniEv { k: VoiceKind; v: number; m?: number; ns?: number[]; steps?: number; sec?: number }

export interface MiniTrack {
  bpm: number
  /** Retard des doubles croches impaires, en fraction de double croche (swing). */
  swing: number
  /** Fréquence du filtre passe-bas qui adoucit la piste. */
  tone: number
  /** Crépitement de vinyle (hop). */
  crackle: boolean
  events: (s: number) => MiniEv[]
}

export const LOOP_STEPS = 128
const parse = (s: string): (number | null)[] => s.replace(/\s/g, '').split('').map((c) => (c === '.' ? null : parseInt(c, 36)))
const mk = (base: number, scale: number[]) => (d: number) => base + scale[((d % scale.length) + scale.length) % scale.length] + 12 * Math.floor(d / scale.length)

// ---- Hora du marché : chill folk, ré mineur, 100 BPM ----
const dmin = mk(62, [0, 2, 3, 5, 7, 8, 10])
const M_HORA = ['7..4.2..4.7.9...', '9.7.4...2.4.7...', '9..7.5..7.9.b...', '8..6.4..6.8.a...', '7..4.2..4.7.9...', '7..5.3..5.7.9...', '8..4.1..4.8.b...', '7.4.2...4.7.....'].map(parse)
const C_HORA: [number, number[]][] = [[50, [0, 3, 7]], [50, [0, 3, 7]], [46, [0, 4, 7]], [48, [0, 4, 7]], [50, [0, 3, 7]], [43, [0, 3, 7]], [45, [0, 4, 7]], [50, [0, 3, 7]]]
const ARP = [0, 1, 2, 1]

function hora(s: number): MiniEv[] {
  const b = (s >> 4) & 7
  const k = s & 15
  const [r, iv] = C_HORA[b]
  const e: MiniEv[] = []
  if (k === 0) { e.push({ k: 'pad', ns: iv.map((x) => r + 12 + x), v: 0.09, steps: 16 }); e.push({ k: 'bass', m: r, v: 0.55, steps: 5 }) }
  if (k === 6) e.push({ k: 'bass', m: r + 12, v: 0.3, steps: 2 })
  if (k === 10) e.push({ k: 'bass', m: r + 7, v: 0.4, steps: 3 })
  if (k % 2 === 0) e.push({ k: 'pluck', m: r + 24 + iv[ARP[(k >> 1) % 4] % 3], v: 0.3 + (k === 0 ? 0.15 : 0), sec: 0.6 })
  const m = M_HORA[b][k]
  if (m !== null) e.push({ k: 'bois', m: dmin(m), v: 0.75, steps: 3 })
  if (k === 0 || k === 8) e.push({ k: 'kick', v: 0.45 })
  if (k === 4 || k === 12) e.push({ k: 'rim', v: 0.22 })
  if (k % 2 === 0) e.push({ k: 'shaker', v: 0.3 + (k % 4 === 0 ? 0.15 : 0) })
  if (k === 12 && b === 3) e.push({ k: 'cloche', m: 88, v: 0.6, sec: 1.4 })
  if (k === 12 && b === 7) e.push({ k: 'cloche', m: 93, v: 0.6, sec: 1.6 })
  return e
}

// ---- Chill hop de la veillée : piano électrique, ré mineur, 82 BPM, swing ----
const pent = mk(62, [0, 3, 5, 7, 10])
const CH_HOP: [number, number[]][] = [[50, [57, 60, 65, 69]], [50, [57, 60, 65, 69]], [55, [58, 62, 65, 67]], [48, [55, 58, 64, 67]], [53, [57, 60, 64, 65]], [46, [58, 62, 65, 69]], [45, [55, 61, 64, 67]], [50, [57, 60, 65, 69]]]
const M_HOP = ['..5.....3.4.....', '....2.3.....1...', '..3.....2.1.....', '....4...3.2.....', '..5...6.5.3.....', '....4.....3.2...', '..3.....5...6...', '7.5.....3.......'].map(parse)

function hop(s: number): MiniEv[] {
  const b = (s >> 4) & 7
  const k = s & 15
  const [r, ch] = CH_HOP[b]
  const e: MiniEv[] = []
  if (k === 0) { ch.forEach((m) => e.push({ k: 'rhodes', m, v: 0.5, sec: 1.9 })); e.push({ k: 'bass', m: r, v: 0.6, steps: 6 }) }
  if (k === 10) { ch.forEach((m) => e.push({ k: 'rhodes', m, v: 0.32, sec: 0.6 })); e.push({ k: 'bass', m: r, v: 0.4, steps: 2 }) }
  if (k === 7) e.push({ k: 'bass', m: r + 7, v: 0.3, steps: 2 })
  const m = M_HOP[b][k]
  if (m !== null) e.push({ k: 'cloche', m: pent(m) + 12, v: 0.55, sec: 1.6 })
  if (k === 0 || k === 7 || k === 10) e.push({ k: 'kick', v: k === 0 ? 0.6 : 0.4 })
  if (k === 4 || k === 12) e.push({ k: 'snare', v: 0.32 })
  if (k % 2 === 0) e.push({ k: 'hat', v: k % 4 === 0 ? 0.35 : 0.2 })
  return e
}

export const MINI_TRACKS: Record<MiniMusicId, MiniTrack> = {
  hora: { bpm: 100, swing: 0, tone: 5200, crackle: false, events: hora },
  hop: { bpm: 82, swing: 0.3, tone: 3200, crackle: true, events: hop },
}

/** Durée d'une double croche (s). */
export const miniStep = (id: MiniMusicId) => 60 / MINI_TRACKS[id].bpm / 4

/** Quelle musique pour quel mini-jeu (choix de Léo) : session = chill hop, jeu du jour et jeux bonus = hora. */
export const MINI_MUSIC_FOR = { session: 'hop', jeuDuJour: 'hora', bonus: 'hora' } as const

/** Volume réglé dans Profil (0,05 à 1), 0,35 par défaut. */
export const clampMusicVolume = (v: number | undefined) => Math.min(1, Math.max(0.05, Number.isFinite(v) ? (v as number) : 0.35))
