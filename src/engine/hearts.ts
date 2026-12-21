// Cœurs (v0.13), règles VALIDÉES par Léo le 2026-12-10 :
// - 5 cœurs ; une erreur en exercice (quiz, grammaire, conjugaisons, boss) en coûte un, jamais en révision ;
// - recharge seule : +1 toutes les 4 h, jusqu'à 5 ;
// - à 0 : UN quiz de récupération par jour (5 questions, 1 faute permise) = +2 cœurs (Storklang v3, choix de Léo du 2026-12-20) ;
// - au-delà de 5 seulement par le Jeu du jour (+2, une fois par jour) et les objets (v0.14), jusqu'à 10.
// Les jeux bonus n'existent plus : `bonusDay` n'est conservé que pour lire les anciennes sauvegardes.
export const BASE = 5
export const MAX = 10
export const REGEN_MS = 4 * 60 * 60 * 1000
export const RECOVERY_GAIN = 2
export const RECOVERY_TRIES = 1
export const RECOVERY_QUESTIONS = 5
export const RECOVERY_FAULTS = 1

export interface HeartsState {
  count: number
  /** Départ (ms) du compte à rebours de la recharge ; utile seulement sous 5 cœurs. */
  anchor: number
  /** Jour local (AAAA-MM-JJ) et nombre d'essais de récupération ce jour-là. */
  recoveryDay?: string
  recoveryTries?: number
  /** Jour local du dernier jeu du jour gagné. */
  minigameDay?: string
  /** Ancien jeu bonus (supprimé en v3) : champ ignoré, gardé pour les anciennes sauvegardes. */
  bonusDay?: string
}

export function initial(now: number): HeartsState {
  return { count: BASE, anchor: now }
}

/** Applique la recharge écoulée jusqu'à `now`. */
export function regen(s: HeartsState, now: number): HeartsState {
  if (s.count >= BASE) return s
  const n = Math.floor(Math.max(0, now - s.anchor) / REGEN_MS)
  if (n === 0) return s
  const count = Math.min(BASE, s.count + n)
  return { ...s, count, anchor: count >= BASE ? now : s.anchor + n * REGEN_MS }
}

/** Heure (ms) du prochain cœur rechargé, ou undefined à 5 et plus. */
export function nextRegenAt(s: HeartsState, now: number): number | undefined {
  const r = regen(s, now)
  return r.count >= BASE ? undefined : r.anchor + REGEN_MS
}

/** Une erreur en exercice. Sous bouclier, rien n'est perdu. */
export function lose(s: HeartsState, now: number, shield = false): HeartsState {
  const r = regen(s, now)
  if (shield || r.count <= 0) return r
  // En passant sous 5, le compte à rebours démarre maintenant.
  const anchor = r.count >= BASE ? now : r.anchor
  return { ...r, count: r.count - 1, anchor }
}

export function add(s: HeartsState, n: number, now: number): HeartsState {
  const r = regen(s, now)
  const count = Math.min(MAX, r.count + n)
  return { ...r, count, anchor: count >= BASE ? now : r.anchor }
}

export function triesLeft(s: HeartsState, day: string): number {
  return Math.max(0, RECOVERY_TRIES - (s.recoveryDay === day ? s.recoveryTries ?? 0 : 0))
}

/** Enregistre un essai de récupération (réussi ou non). */
export function recoveryAttempt(s: HeartsState, day: string, success: boolean, now: number): HeartsState {
  const used = s.recoveryDay === day ? s.recoveryTries ?? 0 : 0
  if (used >= RECOVERY_TRIES) return s
  const t = { ...s, recoveryDay: day, recoveryTries: used + 1 }
  return success ? add(t, RECOVERY_GAIN, now) : regen(t, now)
}

/** Résultat d'un quiz de récupération : réussi si au plus 1 faute sur 5. */
export function recoveryPassed(faults: number): boolean {
  return faults <= RECOVERY_FAULTS
}

export function minigameAvailable(s: HeartsState, day: string): boolean {
  return s.minigameDay !== day
}

export const MINIGAME_GAIN = 2
export function minigameWin(s: HeartsState, day: string, now: number): HeartsState {
  if (!minigameAvailable(s, day)) return s
  return add({ ...s, minigameDay: day }, MINIGAME_GAIN, now)
}

/** Cœurs rendus en fin d'exercice (v0.16.3, VALIDÉ par Léo le 2026-12-12) : à partir de 75 % de bonnes réponses,
 *  des cœurs perdus pendant l'exercice reviennent. Plafonné à 1 cœur par exercice (retour de Léo du 2026-12-18 : 3 d'un coup,
 *  c'était trop facile). Les boss n'y ont pas droit (appel avec boss = true). */
export const REFUND_RATIO = 0.75
export const REFUND_MAX = 1
export function heartsRefund(correct: number, total: number, lost: number, boss = false): number {
  if (boss || lost <= 0 || total <= 0) return 0
  return correct / total >= REFUND_RATIO - 1e-9 ? Math.min(lost, REFUND_MAX) : 0
}
