// « S'entraîner dessus » (M3) : un quiz ciblé sur les mots d'un point du journal d'erreurs.
// Gardé le temps du quiz (« Refaire un quiz » rejoue le même point), effacé en quittant.
import type { QuizKind } from '../engine/quiz'

export interface Practice {
  title: string
  itemIds: string[]
  /** Types conseillés ; vide = tous. */
  kinds: QuizKind[]
}

export const practice = $state<{ current: Practice | null }>({ current: null })
