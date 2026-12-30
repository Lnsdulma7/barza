// Conjugaisons côté base locale : contenu des packs installés, suivi `skills`, tentatives et journal d'erreurs.
// Pas d'attente de `packsReady` : la requête reste suivie par liveQuery (voir cards-data.ts).
import { readPacks } from './packs-cache'
import { packsOfLang } from '../engine/packs'
import { chrono } from '../engine/chrono'
import { attemptKind, choiceExercisesOf, conjSkillId, tableRating, verbsOf, type FormPrompt, type Slot, type TenseId } from '../engine/conj'
import type { Verdict } from '../engine/quiz'
import { dueNow, newSkill, reviewSkill, Rating, type Skill } from '../engine/skills'
import { boostField } from '../engine/piment'
import { db, DEFAULT_SETTINGS, type BarzaDB } from './db'

export async function loadConjContext(base: BarzaDB = db) {
  const [packs, skills] = await Promise.all([readPacks(base), base.skills.where('kind').equals('conj').toArray()])
  const data = packsOfLang(packs.map((p) => p.data))
  const verbs = verbsOf(data).sort((a, b) => a.inf.localeCompare(b.inf, 'ro'))
  return {
    verbs,
    byId: new Map(verbs.map((v) => [v.id, v])),
    exercises: choiceExercisesOf(data),
    skills: new Map<string, Skill>(skills.map((s) => [s.id, s])),
  }
}

export type ConjContext = Awaited<ReturnType<typeof loadConjContext>>

async function logAnswer(base: BarzaDB, verbId: string, kind: string, verdict: Verdict, answer: string, expected: string, now: Date, ms?: number) {
  await base.attempts.add({ itemId: verbId, exercise: kind, correct: verdict !== 'faux', answer, verdict, expected, at: now, ms, ...boostField(verdict) })
  if (verdict !== 'juste') {
    const id = `${verbId}|${kind}${verdict === 'presque' ? '|diacritiques' : ''}`
    const prev = await base.errors.get(id)
    await base.errors.put({ id, itemId: verbId, kind: verdict === 'presque' ? 'diacritiques' : kind, count: (prev?.count ?? 0) + 1, lastAt: now, note: answer || undefined })
  }
}

/** Un tableau complété : une tentative par case, puis une note FSRS pour le couple verbe + temps. */
export async function recordTable(verbId: string, tense: TenseId, cells: Slot[], answers: string[], verdicts: Verdict[], mode = 'tableau', now = new Date(), base: BarzaDB = db, ms = chrono.take()) {
  // Temps du tableau entier réparti sur ses cases (cible : 5 s par case).
  const perCell = ms !== undefined && cells.length ? Math.round(ms / cells.length) : undefined
  await base.transaction('rw', [base.attempts, base.errors, base.skills], async () => {
    for (let i = 0; i < cells.length; i++) await logAnswer(base, verbId, attemptKind(mode, tense), verdicts[i], answers[i] ?? '', cells[i].expected, now, perCell)
    const id = conjSkillId(verbId, tense)
    const skill = (await base.skills.get(id)) ?? newSkill('conj', verbId, now, tense)
    await base.skills.put(reviewSkill(skill, tableRating(verdicts), now))
  })
}

/**
 * Une forme isolée (sprint, roulette, boss, choix du temps). Pas de note FSRS sur une seule forme ;
 * en cas d'erreur, le couple verbe + temps revient tout de suite dans « À revoir » (créé s'il n'existait pas).
 */
export async function recordForm(p: Pick<FormPrompt, 'verbId' | 'tense' | 'expected'>, mode: string, verdict: Verdict, answer: string, now = new Date(), base: BarzaDB = db, ms = chrono.take()) {
  await base.transaction('rw', [base.attempts, base.errors, base.skills], async () => {
    await logAnswer(base, p.verbId, attemptKind(mode, p.tense), verdict, answer, p.expected, now, ms)
    if (verdict !== 'faux') return
    const id = conjSkillId(p.verbId, p.tense)
    const skill = await base.skills.get(id)
    await base.skills.put(skill ? dueNow(skill, now) : reviewSkill(newSkill('conj', p.verbId, now, p.tense), Rating.Again, now))
  })
}

export const BOSS_ACHIEVEMENT = 'boss.conj.irreguliers-1'

export async function recordBossWin(now = new Date(), base: BarzaDB = db) {
  if (!(await base.achievements.get(BOSS_ACHIEVEMENT))) await base.achievements.put({ id: BOSS_ACHIEVEMENT, at: now })
}

export async function loadConjSettings<T extends object>(mode: string, fallback: T, base: BarzaDB = db): Promise<T> {
  const s = await base.settings.get('me')
  return { ...fallback, ...((s?.conj?.[mode] as Partial<T>) ?? {}) }
}

export async function saveConjSettings(mode: string, value: object, base: BarzaDB = db) {
  const s = await base.settings.get('me')
  await base.settings.put({ ...DEFAULT_SETTINGS, ...s, conj: { ...s?.conj, [mode]: value } })
}
