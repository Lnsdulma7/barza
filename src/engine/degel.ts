// Gel et dégel (v0.41, VALIDÉS par Léo le 2026-12-17) : au retour après un gel, l'écran gèle (page Gel). Quand les 100 XP du jour
// sont atteints, la glace se brise (dégel), juste avant « La flamme ». Deux dégels (D1 la flamme brise la glace, D2 le coup de bec
// de Barza) qui alternent : un dégel sur deux. Jamais de reproche : le gel n'est pas une perte, c'est une protection.
import type { StreakState } from './xp'
import { joursGeles } from './arrivee'
import { dayKey } from './xp'

export type DegelVariante = 'D1' | 'D2'

/** D1 au 1er dégel, D2 au 2e, D1 au 3e… `dejaJoues` = nombre de dégels déjà montrés. */
export function degelVariante(dejaJoues: number): DegelVariante {
  return dejaJoues % 2 === 0 ? 'D1' : 'D2'
}

/**
 * Nombre de jours gelés à dégeler maintenant, ou 0. Il faut : la série vient d'être validée par cette séance, hier a été sauvé
 * par un gel, et le dégel de ce jour n'a pas encore été joué.
 */
export function degelAJouer(streak: StreakState, serieFranchie: boolean, dejaJoue: boolean, now = new Date()): number {
  if (!serieFranchie || dejaJoue || streak.yesterday !== 'gel') return 0
  const hier = new Date(now)
  hier.setDate(hier.getDate() - 1)
  return Math.max(1, joursGeles(streak.frozenDays, dayKey(hier)))
}
