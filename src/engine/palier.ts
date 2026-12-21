// Montée en difficulté des jeux bonus et des jeux de Vulpița (choix de Léo, 2026-12-18) : 4 paliers par jeu,
// on monte après 2 victoires à ce palier-là, on ne redescend jamais (une défaite ne fait rien perdre).
// Le palier se déduit du nombre total de victoires du jeu : palier = 1 + victoires / 2, plafonné à 4.
import { t } from '../i18n'
export type Palier = 1 | 2 | 3 | 4
export const PALIER_MAX = 4
export const WINS_PER_PALIER = 2
export type PalierGame = 'drum' | 'placinte' | 'cosuri' | 'hora' | 'marche' | 'vendange'
const PALIER_NAME_KEYS = ['voyageMoteur.palierDoux', 'voyageMoteur.palierActuel', 'voyageMoteur.palierCostaud', 'voyageMoteur.palierExpert'] as const

export function palierOf(wins: number): Palier {
  return Math.min(PALIER_MAX, 1 + Math.floor(Math.max(0, wins) / WINS_PER_PALIER)) as Palier
}
/** Victoires qui restent avant le palier suivant (0 au palier maximal). */
export function winsToNext(wins: number): number {
  return palierOf(wins) >= PALIER_MAX ? 0 : WINS_PER_PALIER - (Math.max(0, wins) % WINS_PER_PALIER)
}
export const palierLabel = (p: Palier) => t('voyageMoteur.palierJeu', { n: p, nom: t(PALIER_NAME_KEYS[p - 1]) })
