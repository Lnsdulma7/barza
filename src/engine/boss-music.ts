// Musiques de combat (v0.17, VALIDÉES par Léo le 2026-12-13) : A1 « Hora espiègle » (boss d'Apprendre)
// et S1 « Marche de la forteresse » (super boss). Gamme à seconde augmentée sur ré, générées en Web Audio.
// Pur : motifs et tempo ; le jeu des notes est dans ui/bossMusic.ts.

export type MusicId = 'apprendre' | 'super'
/** Gamme à seconde augmentée (ré, mi♭, fa♯, sol, la, si♭, do). */
const SCALE = [0, 1, 4, 5, 7, 8, 10]
export const degree = (d: number, base: number) => base + SCALE[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7)

/** 1 caractère = 1 double croche ; chiffre ou lettre = degré, « . » = silence. */
export const pattern = (s: string): (number | null)[] => s.replace(/\s/g, '').split('').map((c) => (c === '.' ? null : parseInt(c, 36)))

export interface Music {
  bpm: number
  steps: number
  melody: (number | null)[]
}

export const MUSICS: Record<MusicId, Music> = {
  apprendre: { bpm: 132, steps: 64, melody: pattern('7.89 7.54 5.4. 3.4. 7.89 7.54 4321 0... 4.45 7.54 5.4. 3.21 4.45 7.89 a987 7...') },
  super: { bpm: 100, steps: 64, melody: pattern('0... ..1. 0... .... 4... ..5. 4.3. 1... 0... ..1. 0... 4... 5.4. 3.1. 0... ....') },
}

/** Durée d'une double croche (s). `rage` : boss presque vaincu (super boss) ou dernière question du mini duel (v0.35) : tempo +12 %. */
export const stepLength = (id: MusicId, rage = false) => 60 / (MUSICS[id].bpm * (rage ? 1.12 : 1)) / 4

/** Le boss est « presque vaincu » au dernier quart de sa vie. */
export const isRage = (life: number, total: number) => total > 0 && life > 0 && life / total <= 0.25
