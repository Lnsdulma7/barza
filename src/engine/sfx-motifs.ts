// Habillage sonore (v0.11.1) : motifs et vibrations, données pures et testables.
// Sons originaux générés par synthèse (Web Audio), aucun fichier audio, aucune banque de sons.
// Validés sur la page d'écoute https://claude.ai/artifact/PQoJAN7PSnWzvukNPUT2wF .

export type SfxEvent =
  | 'juste' | 'faux' | 'presque' | 'combo' | 'objectif' | 'gel'
  // Branchés plus tard : voyage (v0.12), boss et coffres (v0.13).
  | 'etape' | 'victoire' | 'echec' | 'coffre'

export type Timbre = 'bois' | 'tambal' | 'cloche'

/** Une note : [note MIDI, départ en s, vélocité 0..1, durée relative]. */
export type Note = [midi: number, at: number, vel: number, len?: number]

export interface Motif {
  notes: Note[]
  /** Ajoute un voile de clochette une octave au-dessus (gel). */
  frost?: boolean
}

export const MOTIFS: Record<SfxEvent, Motif> = {
  juste: { notes: [[76, 0, 0.7], [81, 0.085, 0.9]] },
  // Jamais de buzzer : deux notes graves, courtes et douces.
  faux: { notes: [[57, 0, 0.55, 1.2], [55, 0.13, 0.4, 1.4]] },
  presque: { notes: [[76, 0, 0.6], [79, 0.1, 0.5], [76, 0.2, 0.45]] },
  combo: { notes: [[72, 0, 0.55], [76, 0.07, 0.65], [79, 0.14, 0.75], [84, 0.21, 0.9]] },
  objectif: { notes: [[72, 0, 0.55], [76, 0.09, 0.6], [79, 0.18, 0.65], [84, 0.27, 0.75], [88, 0.42, 0.9, 2], [79, 0.42, 0.4, 2], [84, 0.42, 0.5, 2]] },
  gel: { frost: true, notes: [[93, 0, 0.45], [88, 0.08, 0.4], [91, 0.16, 0.4], [96, 0.27, 0.5, 2]] },
  etape: { notes: [[74, 0, 0.55], [76, 0.12, 0.55], [77, 0.24, 0.6], [81, 0.36, 0.75], [79, 0.58, 0.6], [81, 0.7, 0.9, 2]] },
  victoire: { notes: [[67, 0, 0.6], [72, 0.1, 0.65], [76, 0.2, 0.7], [79, 0.3, 0.75], [84, 0.46, 1, 2.2], [76, 0.46, 0.5, 2.2], [79, 0.46, 0.55, 2.2]] },
  echec: { notes: [[76, 0, 0.45], [74, 0.18, 0.45], [72, 0.36, 0.5], [67, 0.6, 0.35, 1.8], [72, 0.6, 0.45, 1.8]] },
  coffre: { notes: [[72, 0, 0.4], [74, 0.035, 0.42], [76, 0.07, 0.44], [79, 0.105, 0.46], [81, 0.14, 0.48], [84, 0.175, 0.5], [86, 0.21, 0.52], [88, 0.245, 0.55], [96, 0.42, 0.6, 1.6], [100, 0.5, 0.55, 1.8]] },
}

/** Vibrations (API Vibration), en ms. 0 = aucune. */
export const VIBRATIONS: Record<SfxEvent, number | number[]> = {
  juste: 0,
  faux: 40,
  presque: [15, 60, 15],
  combo: [20, 40, 20],
  objectif: [30, 60, 30, 60, 60],
  gel: [10, 40, 10, 40, 10],
  etape: [30, 60, 30],
  victoire: [30, 60, 30, 60, 80],
  echec: 30,
  coffre: [15, 30, 15, 30, 40],
}

/** Durée de chaque timbre pour une note de longueur relative 1, en s. */
export const BASE_DECAY: Record<Timbre, number> = { bois: 0.32, tambal: 0.45, cloche: 0.55 }

export const midiToHz = (n: number) => 440 * 2 ** ((n - 69) / 12)

/** Durée totale d'un motif (dernière note + sa queue), en s. */
export function motifDuration(ev: SfxEvent, timbre: Timbre): number {
  return Math.max(...MOTIFS[ev].notes.map(([, at, , len = 1]) => at + BASE_DECAY[timbre] * len))
}

/** Volume (0..1) du réglage vers le gain maître : courbe douce, plafonné bas. */
export const masterGain = (volume: number) => Math.max(0, Math.min(1, volume)) ** 1.6 * 0.6
