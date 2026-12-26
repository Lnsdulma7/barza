// « Préparer mon examen » (design validé le 2026-12-21, maquettes du 2026-12-25) : logique pure, testée dans
// tests/examen.test.ts. La session du jour se concentre sur un sujet jusqu'à la date ; le chemin normal est en pause.
import type { ExerciseItem, LessonItem } from './content-types'
import { themesWithLessons, type GrammarIndex } from './grammar'
import { tx, type LangCode, type Localized } from './langs'
import { shuffle, type Rng } from './quiz'

/** Jusqu'à 3 sujets combinés ; le 2e et le 3e sont réservés à la formule Plus. */
export const MAX_SUBJECTS = 3
export const EXERCISES_PER_DAY = 10
export const DEFI_SIZE = 5
export const MOCK_SIZE = 10

export type Level = 1 | 2 | 3 | 4
export type ExamStep = 'notions' | 'exercices' | 'defi'

export interface ExamState {
  subjects: string[]
  level: Level
  /** Niveau choisi pour chaque sujet (absent : `level`). */
  levels?: Record<string, Level>
  /** Jour de l'examen, AAAA-MM-JJ (heure locale). */
  date: string
  /** Jour de début de la préparation. */
  started: string
  /** Sessions terminées : fait avancer la leçon du jour. */
  sessions: number
  /** Étapes faites aujourd'hui. */
  day?: { key: string; steps: ExamStep[] }
}

export interface LevelChoice {
  level: Level
  /** Exemples de cours : ce qui est entre {{…}} est la forme conjuguée, affichée en vert. */
  examples: string[]
  label: string
  lessonIds: string[]
}

export interface Subject {
  id: string
  title: string
  family: string
  example: string
  notions: { title: string; example: string; lessonIds: string[] }[]
  lessonIds: string[]
  levels: LevelChoice[]
}

export interface SubjectConfig {
  id: string
  title: Localized
  family: Localized
  example: string
  notions: { title: Localized; example: string; lessons: string[] }[]
  levels: { examples: string[]; label: Localized; lessons: string[] }[]
}

export function subjectFromConfig(c: SubjectConfig): Subject {
  const notions = c.notions.map((n) => ({ title: tx(n.title), example: n.example, lessonIds: n.lessons }))
  return {
    id: c.id, title: tx(c.title), family: tx(c.family), example: c.example, notions,
    lessonIds: notions.flatMap((n) => n.lessonIds),
    levels: c.levels.map((l, i) => ({ level: (i + 1) as Level, examples: l.examples, label: tx(l.label), lessonIds: l.lessons })),
  }
}

/** Première phrase à trous d'une leçon, réponse comprise : « She {{played}} tennis. » */
function exampleOf(lesson: LessonItem, idx: GrammarIndex): string | undefined {
  for (const id of lesson.exercises) {
    const ex = idx.exercises.get(id)
    if (ex?.kind === 'cloze') return ex.prompt
  }
  return undefined
}

/** Roumain : un sujet par thème de grammaire, avec ses leçons existantes ; au plus 4 exemples de niveau. */
export function subjectsFromGrammar(idx: GrammarIndex, family: string): Subject[] {
  return themesWithLessons(idx).map((th) => {
    const size = Math.ceil(th.lessons.length / 4)
    const levels: LevelChoice[] = []
    for (let i = 0; i < th.lessons.length; i += size) {
      const group = th.lessons.slice(i, i + size)
      const example = group.map((l) => exampleOf(l, idx)).find(Boolean)
      if (example) levels.push({ level: (levels.length + 1) as Level, examples: [example], label: tx(group[0].title), lessonIds: group.map((l) => l.id) })
    }
    return {
      id: `gram:${th.id}`, title: th.title, family, example: th.lessons[0].teaser ?? '',
      notions: th.lessons.map((l) => ({ title: tx(l.title), example: l.teaser ?? '', lessonIds: [l.id] })),
      lessonIds: th.lessons.map((l) => l.id), levels,
    }
  })
}

/** Jours calendaires jusqu'à l'examen (0 = aujourd'hui, négatif = passé). Sans effet des changements d'heure. */
export function daysLeft(date: string, today: string): number {
  const utc = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) }
  return Math.round((utc(date) - utc(today)) / 86_400_000)
}

export type ExamPhase = 'aucun' | 'actif' | 'apres'

export function examPhase(state: ExamState | undefined, today: string): ExamPhase {
  if (!state) return 'aucun'
  return daysLeft(state.date, today) >= 0 ? 'actif' : 'apres'
}

export function stepsDone(state: ExamState, today: string): ExamStep[] {
  return state.day?.key === today ? state.day.steps : []
}

/** Note une étape faite ; la session compte quand le défi est fini (une fois par jour). */
export function completeStep(state: ExamState, step: ExamStep, today: string): ExamState {
  const done = stepsDone(state, today)
  if (done.includes(step)) return state
  return { ...state, sessions: state.sessions + (step === 'defi' ? 1 : 0), day: { key: today, steps: [...done, step] } }
}

/**
 * Leçons dans l'ordre de travail : celles du niveau choisi, puis les plus difficiles, puis les plus faciles
 * (tout le sujet est vu). Plusieurs sujets sont entrelacés.
 */
export function lessonOrder(subjects: Subject[], level: Level, levels: Record<string, Level> = {}): string[] {
  const perSubject = subjects.map((s) => {
    const own = levels[s.id] ?? level
    const rank = (l: LevelChoice) => (l.level >= own ? l.level - own : 10 + own - l.level)
    const ordered = [...s.levels].sort((a, b) => rank(a) - rank(b)).flatMap((l) => l.lessonIds)
    return [...new Set([...ordered, ...s.lessonIds])]
  })
  const out: string[] = []
  for (let i = 0; perSubject.some((p) => i < p.length); i++)
    for (const p of perSubject) if (p[i]) out.push(p[i])
  return out
}

/** Premier sujet, à partir de `from`, pour lequel on demande un niveau (au moins deux niveaux possibles). */
export function nextLevelIndex(subjects: Subject[], from: number): number {
  return subjects.findIndex((s, i) => i >= from && s.levels.length > 1)
}

/** Dernière réponse par exercice : true = juste. */
export type Results = Map<string, boolean>

/** Ratés d'abord, puis jamais vus, puis déjà réussis. */
function prioritised(ids: string[], results: Results, rng: Rng): string[] {
  const rank = (id: string) => (results.get(id) === false ? 0 : results.has(id) ? 2 : 1)
  return shuffle(ids, rng).sort((a, b) => rank(a) - rank(b))
}

export interface DayPlan {
  lessonId: string
  exercises: string[]
  defi: string[]
  /** La veille et le jour J : le défi devient un contrôle blanc sur tout le sujet. */
  mock: boolean
}

export function planDay(state: ExamState, subjects: Subject[], idx: GrammarIndex, results: Results, today: string, rng: Rng): DayPlan | undefined {
  const order = lessonOrder(subjects, state.level, state.levels).filter((id) => idx.lessonById.has(id))
  if (!order.length) return undefined
  // Étapes déjà faites aujourd'hui (session rejouée) : on reste sur la leçon du jour.
  const replay = stepsDone(state, today).includes('defi')
  const turn = Math.max(0, state.sessions - (replay ? 1 : 0))
  const lessonId = order[turn % order.length]
  const of = (id: string) => (idx.lessonById.get(id)?.exercises ?? []).filter((e) => idx.exercises.has(e))
  const exercises = prioritised(of(lessonId), results, rng).slice(0, EXERCISES_PER_DAY)
  const mock = daysLeft(state.date, today) <= 1
  const covered = mock ? order : order.slice(0, Math.min(order.length, turn + 1))
  const taken = new Set(exercises)
  let pool = covered.flatMap(of).filter((e) => !taken.has(e))
  if (!pool.length) pool = exercises
  return { lessonId, exercises, defi: prioritised(pool, results, rng).slice(0, mock ? MOCK_SIZE : DEFI_SIZE), mock }
}

/** 5 questions à choix pour « Je ne sais pas », réparties des plus faciles aux plus difficiles. */
export function levelTest(subject: Subject, idx: GrammarIndex, rng: Rng, size = 5): ExerciseItem[] {
  const pools = subject.levels.map((l) =>
    shuffle(l.lessonIds.flatMap((id) => idx.lessonById.get(id)?.exercises ?? []), rng)
      .map((e) => idx.exercises.get(e))
      // Pas les questions de prononciation (« /t/ ») : elles ne disent rien du niveau de grammaire.
      .filter((e): e is ExerciseItem => !!e && !!e.options && (e.kind === 'choice' || e.kind === 'cloze') && !/\/[^/ ]+\//.test(e.prompt)))
  const out: ExerciseItem[] = []
  for (let i = 0; out.length < size && pools.some((p) => i < p.length); i++)
    for (const p of pools) if (p[i] && out.length < size) out.push(p[i])
  // Peu de QCM rédigés : on complète avec des phrases à trous, avec des propositions tirées des autres réponses.
  if (out.length < size) {
    const all = shuffle(subject.lessonIds.flatMap((id) => idx.lessonById.get(id)?.exercises ?? []), rng)
      .map((e) => idx.exercises.get(e)).filter((e): e is ExerciseItem => e?.kind === 'cloze' && !e.options)
    const answers = [...new Set(all.map((e) => e.accept['1']?.[0]).filter((a): a is string => !!a))]
    for (const e of all) {
      if (out.length >= size) break
      const good = e.accept['1']![0]
      const others = shuffle(answers.filter((a) => a.toLowerCase() !== good.toLowerCase()), rng).slice(0, 2)
      out.push({ ...e, options: [good, ...others] })
    }
  }
  return out
}

/** Niveau de départ selon le nombre de bonnes réponses au petit test. */
export function levelFromScore(correct: number, total: number, levels: number): Level {
  if (!total) return 1
  const rate = correct / total
  const level = rate >= 0.99 ? 4 : rate >= 0.75 ? 3 : rate >= 0.35 ? 2 : 1
  return Math.min(level, Math.max(1, levels)) as Level
}

/** Coupe « She {{played}}. » en morceaux ; les impairs sont la forme à montrer en vert. */
export function splitForms(example: string): string[] {
  return example.split(/\{\{(.+?)\}\}/)
}

export type ExamStates = Partial<Record<LangCode, ExamState>>
