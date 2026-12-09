// Suivi FSRS des compétences hors cartes de vocabulaire (table Dexie `skills`, partagée avec la Grammaire).
// Conjugaisons : une compétence par couple verbe + temps (validé par Léo le 2026-12-09 : suivi propre,
// hors de la file de Réviser). Grammaire : une compétence par leçon (kind « lecon »).
import { createEmptyCard, Rating, State, type Card, type Grade } from 'ts-fsrs'
import { makeScheduler } from './srs'

export type SkillKind = 'conj' | 'lecon'

export interface Skill {
  /** `conj:<verbId>#<temps>` ou `lecon:<lessonId>` */
  id: string
  kind: SkillKind
  /** Élément de contenu suivi (verbe, leçon). */
  ref: string
  /** Temps travaillé (conjugaisons seulement). */
  tense?: string
  due: Date
  stability: number
  difficulty: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  state: State
  lastReview?: Date
  /** Dernière note donnée (1 à 4). */
  lastRating?: Grade
  createdAt: Date
}

/** Seuil « maîtrisé », identique aux cartes (validé : stabilité ≥ 21 jours). */
export const SKILL_MASTERED_DAYS = 21

export function skillId(kind: SkillKind, ref: string, tense?: string): string {
  return tense ? `${kind}:${ref}#${tense}` : `${kind}:${ref}`
}

export function newSkill(kind: SkillKind, ref: string, now: Date, tense?: string): Skill {
  const c = createEmptyCard(now)
  return {
    id: skillId(kind, ref, tense), kind, ref, ...(tense ? { tense } : {}),
    due: c.due, stability: c.stability, difficulty: c.difficulty, scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps, reps: c.reps, lapses: c.lapses, state: c.state, createdAt: now,
  }
}

function toFsrs(s: Skill): Card {
  return {
    due: s.due, stability: s.stability, difficulty: s.difficulty, elapsed_days: 0, scheduled_days: s.scheduledDays,
    learning_steps: s.learningSteps, reps: s.reps, lapses: s.lapses, state: s.state, last_review: s.lastReview,
  }
}

/** Applique une note FSRS à une compétence. */
export function reviewSkill(s: Skill, rating: Grade, now: Date, scheduler = makeScheduler()): Skill {
  const { card: c } = scheduler.next(toFsrs(s), now, rating)
  return {
    ...s, due: c.due, stability: c.stability, difficulty: c.difficulty, scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps, reps: c.reps, lapses: c.lapses, state: c.state, lastReview: c.last_review, lastRating: rating,
  }
}

/** Erreur hors révision (sprint, roulette…) : la compétence revient tout de suite, sans toucher à sa stabilité. */
export function dueNow(s: Skill, now: Date): Skill {
  return s.due.getTime() <= now.getTime() ? s : { ...s, due: now }
}

export function isSkillDue(s: Skill, now: Date): boolean {
  return s.state !== State.New && s.due.getTime() <= now.getTime()
}

export function isMastered(s: Skill | undefined): boolean {
  return !!s && s.state === State.Review && s.stability >= SKILL_MASTERED_DAYS
}

export { Rating, State }
