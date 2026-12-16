// Séance de conjugaison en préparation (C5 → C4). Gardée en mémoire le temps de la séance.
import type { Pair, TenseId } from '../../engine/conj'

export type ConjMode = 'tableau' | 'sprint' | 'roulette' | 'choix' | 'boss'

export interface ConjSessionConfig {
  mode: ConjMode
  /** Titre affiché en haut de la séance. */
  title: string
  verbIds: string[]
  tenses: TenseId[]
  /** Nombre de tableaux ou de questions. */
  length: number
  /** Tableaux imposés (« À revoir », fiche verbe). */
  pairs?: Pair[]
  /** Boss d'Apprendre par temps (quête) ; absent = boss des irréguliers. */
  bossId?: string
}

export const conjSession = $state<{ current: ConjSessionConfig | null }>({ current: null })

export const MODES: Record<Exclude<ConjMode, 'boss'>, { label: string; sub: string }> = {
  tableau: { label: 'Tableau', sub: '6 personnes' },
  sprint: { label: 'Sprint', sub: '60 secondes' },
  roulette: { label: 'Roulette', sub: 'au hasard' },
  choix: { label: 'Choix du temps', sub: 'en contexte' },
}
