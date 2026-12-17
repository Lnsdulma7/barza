// Musiques de la page de fête (v0.36, VALIDÉES par Léo le 2026-12-17) : « Fanfare de nuntă » pour toutes les fêtes,
// « Colindă aux clochettes » pour les fêtes d'hiver. Courtes (8 et 12 s), jouées une fois, sans boucle.
// Pur : la liste des notes (en temps), jouée par ui/feteMusic.ts en Web Audio (aucun fichier).
import type { FeteMusique } from './fete-jour'

export type FeteVoice = 'brass' | 'clar' | 'bell' | 'pluck' | 'bass' | 'pad' | 'kick' | 'snare' | 'jingle'
/** Une note : voix, note MIDI, début et durée en temps, vélocité. */
export type FeteNote = [FeteVoice, number, number, number, number]

const HIJAZ = [0, 1, 4, 5, 7, 8, 10]
const deg = (base: number) => (d: number) => base + HIJAZ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)

function fanfare(): FeteNote[] {
  const e: FeteNote[] = []
  const D = deg(62)
  const M: (number | null)[][] = [[4, 5, 4, 3, 2, 3, 4, null], [7, 6, 5, 4, 3, 4, 5, 4], [3, 2, 1, 2, 3, 4, 3, 2], [0, null, null, null, 0, 2, 4, null], [4, 5, 4, 3, 2, 3, 4, null], [7, 8, 7, 6, 5, 6, 7, null], [6, 5, 4, 3, 2, 1, 2, null], [0, null, null, null, null, null, null, null]]
  const H: [number, number[]][] = [[50, [62, 66, 69]], [55, [62, 67, 70]], [50, [62, 66, 69]], [50, [62, 66, 69]], [50, [62, 66, 69]], [48, [63, 67, 72]], [50, [62, 66, 69]], [50, [62, 66, 69]]]
  M.forEach((bar, b) => {
    bar.forEach((d, i) => {
      if (d === null) return
      let L = 0.25
      for (let j = i + 1; j < 8 && bar[j] === null && b % 4 === 3; j++) L += 0.25
      if (b === 7) L = 1.4
      e.push(['clar', D(d) + 12, b * 2 + i * 0.25, L * 0.95, 0.9])
    })
    const [r, ch] = H[b]
    e.push(['bass', r - 12, b * 2, 0.22, 1], ['bass', r - 5, b * 2 + 1, 0.22, 0.9])
    for (const o of [0.5, 1.5]) for (const n of ch) e.push(['brass', n, b * 2 + o, 0.2, 0.55])
    e.push(['kick', 0, b * 2, 0.1, 0.8], ['kick', 0, b * 2 + 1, 0.1, 0.7], ['snare', 0, b * 2 + 0.5, 0.1, 0.6], ['snare', 0, b * 2 + 1.5, 0.1, 0.6])
  })
  for (const n of [62, 66, 69, 74]) e.push(['brass', n, 16, 1.6, 0.9])
  e.push(['bass', 38, 16, 1.4, 1], ['kick', 0, 16, 0.1, 1], ['snare', 0, 16, 0.1, 0.8])
  return e
}

function colinda(): FeteNote[] {
  const e: FeteNote[] = []
  const M: [number, number][][] = [[[74, 1], [74, 1], [71, 1]], [[72, 1], [74, 1], [76, 1]], [[74, 2], [71, 1]], [[69, 3]], [[71, 1], [72, 1], [74, 1]], [[76, 1], [74, 1], [72, 1]], [[71, 1], [69, 1], [66, 1]], [[67, 3]]]
  const C: [number, number[]][] = [[55, [67, 71, 74]], [48, [64, 67, 72]], [55, [67, 71, 74]], [50, [66, 69, 74]], [55, [67, 71, 74]], [48, [64, 67, 72]], [50, [66, 69, 72]], [55, [67, 71, 74]]]
  M.forEach((bar, b) => {
    let t = b * 3
    for (const [n, d] of bar) { e.push(['bell', n + 12, t, d * 0.9, 0.8]); t += d }
    const [r, ch] = C[b]
    for (const n of ch) e.push(['pad', n - 12, b * 3, 2.9, 0.9])
    e.push(['bass', r - 12, b * 3, 1.2, 0.7])
    for (let k = 0; k < 6; k++) e.push(['pluck', ch[k % 3] + (k > 2 ? 12 : 0), b * 3 + k * 0.5, 0.4, 0.5])
    for (let k = 0; k < 3; k++) e.push(['jingle', 0, b * 3 + k, 0.1, k ? 0.5 : 0.8])
  })
  e.push(['bell', 91, 24, 2, 0.7], ['bell', 86, 24, 2, 0.5])
  return e
}

export const FETE_TRACKS: Record<FeteMusique, { bpm: number; notes: () => FeteNote[] }> = {
  fanfare: { bpm: 150, notes: fanfare },
  colinda: { bpm: 126, notes: colinda },
}

/** Durée totale d'une piste, en secondes (dernière note + son extinction). */
export function trackSeconds(id: FeteMusique): number {
  const t = FETE_TRACKS[id]
  return Math.max(...t.notes().map((n) => n[2] + n[3])) * (60 / t.bpm) + 1
}
