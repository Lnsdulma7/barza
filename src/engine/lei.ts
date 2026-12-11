// Lei (monnaie du jeu) et note de fin d'exercice D → S+. Logique pure, testée dans tests/lei.test.ts.
//
// VALIDÉ par Léo le 2026-12-10 (doc « Boutique en lei », cartes) :
// - score sur 100 = précision 80 (juste 1, presque ½, faux 0) + rythme 10 + rattrapage 10 ;
// - rythme : temps moyen des bonnes réponses face à une cible par type d'exercice ; à la cible ou plus vite = 10,
//   au double ou plus = 0. Un bonus seulement : une réponse lente et juste ne fait jamais perdre de points.
//   Pas de chrono en révisions (et pour toute réponse non chronométrée) : 10 points fixes ;
// - rattrapage : +5 par élément déjà raté auparavant et réussi du premier coup dans la session, plafonné à 10 ;
// - notes : S+ ≥ 97 sans faute, S ≥ 90, A ≥ 80, B ≥ 65, C ≥ 50, D en dessous ;
// - lei pour 10 questions : D 1, C 3, B 5, A 8, S 12, S+ 16 ; 20 questions comptées au plus ;
//   niveau du contenu et gains dégressifs comme l'XP (même élément le même jour ½, ¼, 0 ; maîtrisé ½) ;
// - autres gains : objectif du jour 10, tous les 7 jours de série 20, étape du voyage 50, palier de rang 100,
//   record personnel battu 5 (boss 40 en v0.14).
import { LEVEL_MULT, MASTERED_MULT, type Outcome, type XpAward } from './xp'

export type Grade = 'D' | 'C' | 'B' | 'A' | 'S' | 'S+'
export const GRADES: Grade[] = ['D', 'C', 'B', 'A', 'S', 'S+']
export const GRADE_MIN: Record<Grade, number> = { D: 0, C: 50, B: 65, A: 80, S: 90, 'S+': 97 }
export const LEI_PER_10: Record<Grade, number> = { D: 1, C: 3, B: 5, A: 8, S: 12, 'S+': 16 }
export const MAX_COUNTED = 20
export const CATCHUP_POINTS = 5
export const LEI_BONUS = { objectif: 10, serie7: 20, etape: 50, palier: 100, record: 5, boss: 40 } as const
/** Un record ne compte qu'à partir de cette longueur de session. */
export const RECORD_MIN_QUESTIONS = 8

/** Temps cible par réponse (ms), par type d'exercice. */
export function targetMs(exercise: string): number | undefined {
  if (exercise.startsWith('qcm')) return 6000
  if (exercise === 'taper' || exercise === 'trous' || exercise === 'ordre') return 15000
  if (exercise.startsWith('gram:')) return 12000
  if (exercise.startsWith('conj-tableau:')) return 5000
  if (exercise.startsWith('conj-')) return 7000
  return undefined
}

export function gradeOf(score: number, faults: number): Grade {
  if (score >= GRADE_MIN['S+'] && faults === 0) return 'S+'
  if (score >= GRADE_MIN.S) return 'S'
  if (score >= GRADE_MIN.A) return 'A'
  if (score >= GRADE_MIN.B) return 'B'
  if (score >= GRADE_MIN.C) return 'C'
  return 'D'
}

/** Note plafonnée par un objet (lanterne : A, fer à cheval : S). */
export function capGrade(g: Grade, cap?: Grade): Grade {
  return cap && GRADES.indexOf(g) > GRADES.indexOf(cap) ? cap : g
}

export interface Answer {
  outcome: Outcome
  /** Temps de réflexion (ms) ; absent = non chronométré. */
  ms?: number
  exercise?: string
  /** Élément déjà raté avant la session (journal d'erreurs, révision manquée). */
  missedBefore?: boolean
  /** Première réponse de la session sur cet élément. */
  firstTry?: boolean
}

export interface SessionGrade {
  n: number
  precision: number
  rhythm: number
  /** Le rythme n'a pas été chronométré (révisions) : 10 points fixes. */
  untimed: boolean
  /** Temps moyen et cible moyenne des bonnes réponses chronométrées (ms). */
  avgMs?: number
  avgTargetMs?: number
  catchUp: number
  catchUpCount: number
  score: number
  faults: number
  grade: Grade
}

export function gradeSession(answers: Answer[]): SessionGrade | undefined {
  const n = answers.length
  if (!n) return undefined
  const points = answers.reduce((s, a) => s + (a.outcome === 'juste' ? 1 : a.outcome === 'presque' ? 0.5 : 0), 0)
  const precision = Math.round((80 * points) / n * 10) / 10
  const timed = answers.filter((a) => a.outcome !== 'faux' && a.ms !== undefined && a.exercise && targetMs(a.exercise))
  let rhythm = 10
  let avgMs: number | undefined
  let avgTargetMs: number | undefined
  if (timed.length) {
    avgMs = timed.reduce((s, a) => s + a.ms!, 0) / timed.length
    avgTargetMs = timed.reduce((s, a) => s + targetMs(a.exercise!)!, 0) / timed.length
    rhythm = Math.round(10 * Math.min(1, Math.max(0, 2 - avgMs / avgTargetMs)) * 10) / 10
  }
  const catchUpCount = answers.filter((a) => a.missedBefore && a.firstTry && a.outcome === 'juste').length
  const catchUp = Math.min(10, CATCHUP_POINTS * catchUpCount)
  const score = Math.round(precision + rhythm + catchUp)
  const faults = answers.filter((a) => a.outcome === 'faux').length
  return { n, precision, rhythm, untimed: !timed.length, avgMs, avgTargetMs, catchUp, catchUpCount, score, faults, grade: gradeOf(score, faults) }
}

/**
 * Lei d'une session : barème de la note pour 10 questions, multiplié par le poids des réponses
 * (niveau du contenu, gains dégressifs, mot maîtrisé), 20 questions comptées au plus.
 */
export function sessionLei(grade: Grade, awards: Pick<XpAward, 'repeat' | 'event'>[]): number {
  if (!awards.length) return 0
  const w = awards.reduce((s, a) => s + a.repeat * (a.event.mastered ? MASTERED_MULT : 1) * (LEVEL_MULT[a.event.level ?? 'B1'] ?? 1), 0)
  const counted = w * Math.min(1, MAX_COUNTED / awards.length)
  return Math.round((LEI_PER_10[grade] * counted) / 10)
}

/** Nombre de pièces du tas de fin d'exercice (validé : proportionnel, 15 au plus). */
export function pileSize(lei: number): number {
  if (lei <= 0) return 0
  return Math.min(15, Math.max(1, Math.ceil(lei / 2)))
}
