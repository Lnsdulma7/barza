// Série d'exercices d'une préparation d'examen, jouée par GramSession.
import type { GramQuestion, GrammarIndex } from '../../engine/grammar'
import { GRADES, type Grade } from '../../engine/lei'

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

/** Bilan des deux séries (exercices et défi) : totaux, début de la première, plafond de note le plus strict. */
export function combineResults(results: ExamResult[]): ExamResult {
  const caps = results.map((r) => r.cap).filter((c): c is Grade => !!c)
  const sum = (pick: (r: ExamResult) => number) => results.reduce((n, r) => n + pick(r), 0)
  return {
    firstTry: sum((r) => r.firstTry), total: sum((r) => r.total), lost: sum((r) => r.lost), since: results[0].since,
    cap: caps.sort((a, b) => GRADES.indexOf(a) - GRADES.indexOf(b))[0],
  }
}
