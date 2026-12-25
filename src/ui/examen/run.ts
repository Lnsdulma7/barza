// Série d'exercices d'une préparation d'examen, jouée par GramSession.
import type { GramQuestion, GrammarIndex } from '../../engine/grammar'
import type { Grade } from '../../engine/lei'

export interface ExamResult { firstTry: number; total: number; lost: number; since: Date; cap?: Grade }

export interface ExamRun {
  idx: GrammarIndex
  questions: GramQuestion[]
  lessonId: string
  label: string
  title: string
  /** Défi : pas de second essai. */
  retry: boolean
  onDone: (r: ExamResult) => void
  onQuit: () => void
}
