// Jeux bonus : SUPPRIMÉS (décision de Léo du 2026-12-20, Storklang v3). Il ne reste que l'identification du jeu d'un jour passé,
// pour que les trophées « bonus » déjà gagnés (achievements `bonus:<jour>`) soient repris à l'identique (engine/trophees.ts, retro).
import { dayIndex } from './minijeu'

export type BonusGame = 'drum' | 'placinte' | 'cosuri' | 'hora'
export const BONUS_GAMES: BonusGame[] = ['drum', 'placinte', 'cosuri', 'hora']

/** Jeu bonus qu'avait ce jour-là la rotation d'origine (un par jour, 4 jeux). */
export function bonusOfDay(day: string): BonusGame {
  return BONUS_GAMES[((dayIndex(day) % 4) + 4) % 4]
}
