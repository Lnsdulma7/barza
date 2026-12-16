// « S'entraîner dessus » (M3) : un quiz ciblé sur les mots d'un point du journal d'erreurs.
// Gardé le temps du quiz (« Refaire un quiz » rejoue le même point), effacé en quittant.
import type { QuizKind } from '../engine/quiz'
import type { CardItem } from '../engine/packs'

export interface Practice {
  title: string
  itemIds: string[]
  /** Types conseillés ; vide = tous. */
  kinds: QuizKind[]
  /** Session de fête (v0.13) : les mots de la fête, hors des packs installés, et la clé « craciun:2026 ». */
  pool?: CardItem[]
  fete?: { key: string; icone: string }
  /** Combat contre un super boss de ville (v0.19) : identifiant du boss (« statu », « muma »…). */
  superBoss?: string
}

export const practice = $state<{ current: Practice | null }>({ current: null })
