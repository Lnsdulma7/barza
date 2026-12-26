// Cœurs (v0.13), règles VALIDÉES par Léo le 2026-12-10 :
// - 5 cœurs ; une erreur en exercice (quiz, grammaire, conjugaisons, boss) en coûte un, jamais en révision ;
// - recharge seule : +1 toutes les 4 h, jusqu'à 5 ;
// - avec Plus (décision de Léo du 2026-12-25) : 10 cœurs au lieu de 5, +1 toutes les 2 h, et 15 au plus avec les gains ;
// - à 0 : UN quiz de récupération par jour (5 questions, 1 faute permise) = +2 cœurs (Storklang v3, choix de Léo du 2026-12-20) ;
// - au-delà de 5 seulement par le Jeu du jour (+2, une fois par jour) et les objets (v0.14), jusqu'à 10.
// Les jeux bonus n'existent plus : `bonusDay` n'est conservé que pour lire les anciennes sauvegardes.
import { plusActif } from './offre'

export interface Regles {
  /** Cœurs pleins : la recharge s'arrête là. */
  base: number
  /** Plafond avec les gains (Jeu du jour, objets). */
  max: number
  /** Heures pour regagner un cœur. */
  heures: number
}
export const REGLES_GRATUIT: Regles = { base: 5, max: 10, heures: 4 }
export const REGLES_PLUS: Regles = { base: 10, max: 15, heures: 2 }
/** Règles de la formule en cours. */
export const regles = (): Regles => (plusActif() ? REGLES_PLUS : REGLES_GRATUIT)
const regenMs = (r: Regles) => r.heures * 60 * 60 * 1000

export const RECOVERY_GAIN = 2
export const RECOVERY_TRIES = 1
export const RECOVERY_QUESTIONS = 5
export const RECOVERY_FAULTS = 1

export interface HeartsState {
  count: number
  /** Départ (ms) du compte à rebours de la recharge ; utile seulement quand les cœurs ne sont pas pleins. */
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
  return { count: regles().base, anchor: now }
}

/** Applique la recharge écoulée jusqu'à `now`. */
export function regen(s: HeartsState, now: number, r = regles()): HeartsState {
  if (s.count >= r.base) return s
  const n = Math.floor(Math.max(0, now - s.anchor) / regenMs(r))
  if (n === 0) return s
  const count = Math.min(r.base, s.count + n)
  return { ...s, count, anchor: count >= r.base ? now : s.anchor + n * regenMs(r) }
}

/** Heure (ms) du prochain cœur rechargé, ou undefined quand les cœurs sont pleins. */
export function nextRegenAt(s: HeartsState, now: number): number | undefined {
  const r = regles()
  const h = regen(s, now, r)
  return h.count >= r.base ? undefined : h.anchor + regenMs(r)
}

/** Une erreur en exercice. Sous bouclier, rien n'est perdu. */
export function lose(s: HeartsState, now: number, shield = false): HeartsState {
  const r = regles()
  const h = regen(s, now, r)
  if (shield || h.count <= 0) return h
  // Au premier cœur manquant, le compte à rebours démarre maintenant.
  const anchor = h.count >= r.base ? now : h.anchor
  return { ...h, count: h.count - 1, anchor }
}

/** Gagne `n` cœurs, sans dépasser le plafond. Des cœurs déjà au-dessus (gardés après Plus) ne sont jamais retirés. */
export function add(s: HeartsState, n: number, now: number): HeartsState {
  const r = regles()
  const h = regen(s, now, r)
  const count = Math.max(h.count, Math.min(r.max, h.count + n))
  return { ...h, count, anchor: count >= r.base ? now : h.anchor }
}

/**
 * Passage d'une formule à l'autre. La recharge déjà écoulée est comptée aux anciennes règles. En entrant dans Plus, les cœurs
 * sont remplis ; en revenant à Gratuit, ceux qu'on a restent.
 */
export function changerRegles(s: HeartsState, avant: Regles, apres: Regles, now: number): HeartsState {
  const h = regen(s, now, avant)
  return apres.base > avant.base ? { ...h, count: Math.max(h.count, apres.base), anchor: now } : h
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
