// Séance de conjugaison en préparation (C5 → C4). Gardée en mémoire le temps de la séance.
import type { Pair, TenseId } from '../../engine/conj'
import { lazyFields, msg } from '../../i18n/lazy'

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

export const MODES = Object.fromEntries(
  (['tableau', 'sprint', 'roulette', 'choix'] as const).map((m) => [m, lazyFields({}, { label: () => msg(`modesConj.${m}.label`), sub: () => msg(`modesConj.${m}.sub`) })]),
) as Record<Exclude<ConjMode, 'boss'>, { label: string; sub: string }>
