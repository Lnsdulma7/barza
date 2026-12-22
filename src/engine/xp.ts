// XP pondérée, combo, anti-farming, objectif du jour et série (phase 4, v0.11). Logique pure, testée dans tests/xp.test.ts.
//
// Principe : l'XP se DÉDUIT de l'historique (journal des révisions + tentatives d'exercices), jour par jour.
// Tout est local à une journée (combo, gains dégressifs), donc le total d'un jour terminé ne change plus :
// il est figé dans `xpLog` (une ligne « jour » par date) pour qu'un futur changement de barème ne
// retire jamais d'XP déjà gagnée. L'historique d'avant la v0.11 est compté de la même façon
// (VALIDÉ par Léo le 2026-12-09 : XP et série recalculées depuis l'historique).
//
// Barème (maquette X1, lot 8) :
// - révision à l'échéance 10, mot presque oublié retrouvé 15 (rétrievabilité < 0,8), nouveau mot 5 ;
// - quiz : QCM 4, à taper / à trous / dans l'ordre 6 ; grammaire 8, rappel de leçon réussi à l'échéance +15 (bonus dans xpLog) ; conjugaison : case de tableau 2, autres modes 5 ;
// - niveau du contenu ×1 (B1), ×1,1 (B1+), ×1,2 (B2), ×1,3 (B2+), ×1,4 (C1) ;
// - combo de 5 / 10 / 20 bonnes réponses d'affilée : +10 / +20 / +30 % ; « presque juste » : moitié, sans faire monter le combo ;
// - anti-farming : même élément le même jour ½ puis ¼ puis 0 ; mot maîtrisé travaillé sans être dû : ½ ;
// - erreur : 0, jamais de malus.
import { default_w, forgetting_curve, Rating, State } from 'ts-fsrs'
import type { CefrLevel } from './content-types'
import type { ReviewLogEntry } from './srs'
import { startOfDay } from './queue'

/** Version du barème, gardée dans les jours figés. */
export const XP_RULES_VERSION = 1

export const XP_BASE = {
  echeance: 10,
  oublie: 15,
  nouveau: 5,
  qcm: 4,
  production: 6,
  grammaire: 8,
  conjCase: 2,
  conjForme: 5,
  rappelLecon: 15,
  /** Question de compréhension d'une histoire (v0.16). */
  lecture: 10,
} as const

/** Bonus enregistré dans `xpLog` (non déductible de l'historique) : rappel de leçon réussi à l'échéance. */
export const XP_LESSON_BONUS_REASON = 'bonus:rappel-lecon'
/**
 * Bonus de bienvenue (v0.139) : offert une fois, juste après le test de niveau, pour valider la série
 * du jour (demande de Léo le 2026-12-22 — le test ne récompense jamais rien pendant qu'il se déroule).
 */
export const XP_TEST_BONUS_REASON = 'bonus:test-niveau'

export const LEVEL_MULT: Record<string, number> = { B1: 1, 'B1+': 1.1, B2: 1.2, 'B2+': 1.3, C1: 1.4 }
/** Rétrievabilité sous laquelle un mot retrouvé compte comme « presque oublié ». */
export const FORGOTTEN_R = 0.8
/** Deux réponses séparées de plus de 10 minutes n'appartiennent plus au même combo. */
export const COMBO_GAP_MS = 10 * 60_000
export const REPEAT_MULT = [1, 0.5, 0.25] as const
export const MASTERED_MULT = 0.5
export const PRESQUE_MULT = 0.5

/** Objectif du jour en XP (VALIDÉ : 1 carte de l'ancien objectif = 10 XP). */
export const GOAL_CHOICES = [200, 400, 600, 900] as const
export const DEFAULT_GOAL_XP = 400
/** Ancien seuil fixe de la série (jusqu'au 2026-12-19) : encore utilisé pour les jours passés, afin de ne jamais casser une série existante. */
export const STREAK_MIN_XP = 100
/** À partir de ce jour (inclus), la série se valide à la moitié de l'objectif du jour (demande de Léo, 2026-12-20). */
export const STREAK_CUTOVER = '2026-12-20'
/** Seuil de série par objectif : 200 → 100, 400 → 200, 600 → 300, 900 → 450. */
export const STREAK_SEUILS: Record<number, number> = { 200: 100, 400: 200, 600: 300, 900: 450 }
/** XP à atteindre pour valider la série du jour `key` avec l'objectif `goal`. Sans `key` : aujourd'hui. */
export function streakMinXp(goal: number, key?: string): number {
  if (key && key < STREAK_CUTOVER) return STREAK_MIN_XP
  return STREAK_SEUILS[goal] ?? Math.max(1, Math.round(goal / 2))
}
/** XP à offrir après le test de niveau pour tomber pile sur le curseur de série validée (jamais plus). */
export function testBonusXp(todayXp: number, goal: number): number {
  return Math.max(0, streakMinXp(goal) - todayXp)
}

/** Un gel gagné tous les 7 jours de série, 2 en réserve au plus, utilisé automatiquement. */
export const FREEZE_EVERY = 7
export const FREEZE_MAX = 2

export type XpCategory = 'echeance' | 'oublie' | 'nouveau' | 'quiz' | 'grammaire' | 'conjugaison' | 'lecture'
export type Outcome = 'juste' | 'presque' | 'faux'

export interface XpEvent {
  at: Date
  /** Clé anti-farming : même clé le même jour = gains dégressifs. */
  key: string
  category: XpCategory
  base: number
  outcome: Outcome
  level?: CefrLevel | string
  /** Élément déjà maîtrisé et travaillé hors échéance (quiz, conjugaison hors révision). */
  mastered?: boolean
  /** Élément de contenu (mot, exercice, verbe) et type d'exercice : note de fin d'exercice (lei). */
  item?: string
  exercise?: string
  /** Temps de réflexion chronométré (ms), depuis la v0.12.7. */
  ms?: number
  /** Bonus « piment » en % (sablier, ardei iute…), depuis la v0.16.3. Sur les bonnes réponses seulement. */
  boost?: number
  /** Mini duel (v0.35) : XP déjà calculée par son propre barème (engine/duel.ts), hors combo et hors gains dégressifs. */
  fixed?: number
}

export interface XpAward {
  event: XpEvent
  xp: number
  /** Combo atteint avec cette réponse (0 si erreur). */
  combo: number
  comboPct: number
  /** Part de l'XP due au combo. */
  comboXp: number
  /** Multiplicateur anti-farming appliqué (1, ½, ¼ ou 0). */
  repeat: number
  /** Part de l'XP due au bonus piment (v0.16.3). */
  boostXp?: number
}

// ---------------------------------------------------------------- événements

/** Rétrievabilité estimée d'une carte au moment de la révision. */
export function retrievability(elapsedDays: number, stability: number): number {
  if (!(stability > 0) || elapsedDays <= 0) return 1
  return forgetting_curve(default_w, elapsedDays, stability)
}

/**
 * Révision d'une carte de vocabulaire. `prevAt` : révision précédente de la même carte (pour estimer
 * l'oubli). Une carte nouvelle rapporte 5, une révision 10, un mot presque oublié retrouvé 15.
 */
export function reviewEvent(log: Pick<ReviewLogEntry, 'cardId' | 'reviewedAt' | 'rating' | 'stateBefore' | 'stabilityBefore'>, prevAt?: Date, level?: string): XpEvent {
  const outcome: Outcome = log.rating === Rating.Again ? 'faux' : 'juste'
  let category: XpCategory = 'echeance'
  if (log.stateBefore === State.New) category = 'nouveau'
  else if (log.stateBefore === State.Review && prevAt) {
    const days = (log.reviewedAt.getTime() - prevAt.getTime()) / 86_400_000
    if (retrievability(days, log.stabilityBefore) < FORGOTTEN_R) category = 'oublie'
  }
  const item = log.cardId.includes('#') ? log.cardId.slice(0, log.cardId.lastIndexOf('#')) : log.cardId
  return { at: log.reviewedAt, key: `carte|${log.cardId}`, category, base: XP_BASE[category], outcome, level, item, exercise: 'revision' }
}

/** Tentative d'exercice (quiz, grammaire, conjugaison) telle qu'enregistrée dans `attempts`. */
export interface AttemptLike {
  itemId: string
  exercise: string
  correct: boolean
  verdict?: Outcome
  expected?: string
  at: Date
  ms?: number
  boost?: number
  /** Mini duel (v0.35) : XP fixée au moment de la réponse. */
  fixedXp?: number
}

/** Catégorie et base d'une tentative, d'après son type d'exercice. `undefined` : ne rapporte pas d'XP. */
export function attemptBase(exercise: string): { category: XpCategory; base: number } | undefined {
  if (exercise === 'qcm-rec' || exercise === 'qcm-prod') return { category: 'quiz', base: XP_BASE.qcm }
  if (exercise === 'taper' || exercise === 'trous' || exercise === 'ordre') return { category: 'quiz', base: XP_BASE.production }
  if (exercise.startsWith('gram:')) return { category: 'grammaire', base: XP_BASE.grammaire }
  if (exercise.startsWith('hist:')) return { category: 'lecture', base: XP_BASE.lecture }
  if (exercise.startsWith('conj-tableau:')) return { category: 'conjugaison', base: XP_BASE.conjCase }
  if (exercise.startsWith('conj-')) return { category: 'conjugaison', base: XP_BASE.conjForme }
  return undefined
}

export function attemptEvent(a: AttemptLike, level?: string, mastered = false): XpEvent | undefined {
  // Mini duel : son XP est fixée par son barème (3 + combo, ½ à la 1re revanche, 0 ensuite).
  if (a.exercise.startsWith('duel:')) {
    const outcome: Outcome = a.verdict ?? (a.correct ? 'juste' : 'faux')
    return { at: a.at, key: `${a.exercise}|${a.itemId}|${a.at.getTime()}`, category: 'quiz', base: 0, outcome, item: a.itemId, exercise: a.exercise, fixed: a.fixedXp ?? 0 }
  }
  const b = attemptBase(a.exercise)
  if (!b) return undefined
  const outcome: Outcome = a.verdict ?? (a.correct ? 'juste' : 'faux')
  // Une case de tableau se distingue par sa forme attendue (6 personnes d'un même verbe).
  const key = `${a.exercise}|${a.itemId}|${b.category === 'conjugaison' ? (a.expected ?? '') : ''}`
  return { at: a.at, key, category: b.category, base: b.base, outcome, level, mastered, item: a.itemId, exercise: a.exercise, ms: a.ms, ...(a.boost ? { boost: a.boost } : {}) }
}

/** Temps d'une tentative de conjugaison (`conj-<mode>:<temps>`), pour savoir si le couple est maîtrisé. */
export function conjTenseOf(exercise: string): string | undefined {
  return exercise.startsWith('conj-') ? exercise.slice(exercise.indexOf(':') + 1) || undefined : undefined
}

// ---------------------------------------------------------------- score d'une journée

export function comboPct(combo: number): number {
  return combo >= 20 ? 30 : combo >= 10 ? 20 : combo >= 5 ? 10 : 0
}

/**
 * Note les événements d'UNE journée, dans l'ordre chronologique. Le combo compte les bonnes réponses
 * d'affilée (une erreur le remet à zéro, « presque juste » le laisse tel quel, une pause de plus de
 * 10 minutes le termine). Les gains dégressifs comptent toutes les occurrences de la clé ce jour-là.
 */
export function scoreDay(events: XpEvent[]): XpAward[] {
  const sorted = [...events].sort((a, b) => a.at.getTime() - b.at.getTime())
  const seen = new Map<string, number>()
  let combo = 0
  let lastAt = -Infinity
  const out: XpAward[] = []
  for (const e of sorted) {
    if (e.fixed !== undefined) {
      out.push({ event: e, xp: e.outcome === 'faux' ? 0 : e.fixed, combo: 0, comboPct: 0, comboXp: 0, repeat: 1 })
      continue
    }
    const t = e.at.getTime()
    if (t - lastAt > COMBO_GAP_MS) combo = 0
    lastAt = t
    const n = seen.get(e.key) ?? 0
    seen.set(e.key, n + 1)
    const repeat = REPEAT_MULT[n] ?? 0
    if (e.outcome === 'faux') {
      combo = 0
      out.push({ event: e, xp: 0, combo: 0, comboPct: 0, comboXp: 0, repeat })
      continue
    }
    if (e.outcome === 'juste') combo++
    const pct = e.outcome === 'juste' ? comboPct(combo) : 0
    const raw = e.base * (LEVEL_MULT[e.level ?? 'B1'] ?? 1) * repeat * (e.mastered ? MASTERED_MULT : 1) * (e.outcome === 'presque' ? PRESQUE_MULT : 1)
    const boostXp = e.boost ? Math.round(raw * e.boost / 100) : 0
    const xp = Math.round(raw * (1 + pct / 100)) + boostXp
    out.push({ event: e, xp, combo, comboPct: pct, comboXp: xp - boostXp - Math.round(raw), repeat, ...(boostXp ? { boostXp } : {}) })
  }
  return out
}

export function totalXp(awards: XpAward[]): number {
  return awards.reduce((n, a) => n + a.xp, 0)
}

/** Clé locale d'un jour (AAAA-MM-JJ, fuseau du téléphone). */
export function dayKey(d: Date): string {
  const s = startOfDay(d)
  return `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`
}

/** Regroupe des événements par jour local. */
export function groupByDay(events: XpEvent[]): Map<string, XpEvent[]> {
  const m = new Map<string, XpEvent[]>()
  for (const e of events) {
    const k = dayKey(e.at)
    const arr = m.get(k)
    if (arr) arr.push(e)
    else m.set(k, [e])
  }
  return m
}

// ---------------------------------------------------------------- fin de session (S3)

export interface SessionSummary {
  total: number
  /** Une ligne par catégorie : nombre de bonnes réponses et XP hors combo et hors répétitions. */
  lines: { category: XpCategory; count: number; xp: number }[]
  comboXp: number
  /** Bonus piment (sablier, ardei iute…), v0.16.3. */
  boostXp: number
  /** Réponses comptées à moins de 100 % (déjà vues aujourd'hui ou mot maîtrisé). */
  reduced: { count: number; xp: number }
  errors: number
  bestCombo: number
}

/** Résumé des réponses données depuis `since` (début de la session), à partir des notes du jour. */
export function summarizeSession(dayAwards: XpAward[], since: Date): SessionSummary {
  const s = since.getTime()
  const mine = dayAwards.filter((a) => a.event.at.getTime() >= s)
  const lines = new Map<XpCategory, { count: number; xp: number }>()
  const reduced = { count: 0, xp: 0 }
  let comboXp = 0
  let boostXp = 0
  let errors = 0
  let bestCombo = 0
  for (const a of mine) {
    bestCombo = Math.max(bestCombo, a.combo)
    if (a.event.outcome === 'faux') { errors++; continue }
    comboXp += a.comboXp
    boostXp += a.boostXp ?? 0
    const plain = a.xp - a.comboXp - (a.boostXp ?? 0)
    if (a.repeat < 1 || a.event.mastered) {
      reduced.count++
      reduced.xp += plain
      continue
    }
    const l = lines.get(a.event.category) ?? { count: 0, xp: 0 }
    l.count++
    l.xp += plain
    lines.set(a.event.category, l)
  }
  const order: XpCategory[] = ['echeance', 'oublie', 'nouveau', 'quiz', 'grammaire', 'conjugaison']
  return {
    total: totalXp(mine),
    lines: order.filter((c) => lines.has(c)).map((c) => ({ category: c, ...lines.get(c)! })),
    comboXp,
    boostXp,
    reduced,
    errors,
    bestCombo,
  }
}

// ---------------------------------------------------------------- objectif et série

/** Objectif du jour en XP. Ancien objectif en cartes (v0.2 à v0.10) converti : 1 carte = 10 XP. */
export function goalXp(profile: { dailyGoal?: number; dailyGoalXp?: number }): number {
  if (profile.dailyGoalXp && profile.dailyGoalXp > 0) return profile.dailyGoalXp
  if (profile.dailyGoal && profile.dailyGoal > 0) return profile.dailyGoal * 10
  return DEFAULT_GOAL_XP
}

export interface StreakState {
  /** Jours de série en cours (aujourd'hui compris s'il est validé). */
  streak: number
  freezes: number
  record: number
  todayValidated: boolean
  /** Jours sauvés par un gel (clés AAAA-MM-JJ). */
  frozenDays: string[]
  /** Ce qui s'est passé hier, pour le bandeau de l'accueil. */
  yesterday: 'valide' | 'gel' | 'perdue' | 'rien'
  /** Longueur de la série perdue hier (bandeau « Nouvelle série »). */
  lostStreak: number
  /** Gels achetés en boutique (v0.12.7) pas encore utilisés. */
  boughtLeft: number
  /** Premier jour validé de la série en cours (v0.40, pages d'arrivée : un palier se reconnaît par ce jour). */
  runStart?: string
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/**
 * Série de jours, déduite des totaux d'XP par jour. Un jour compte dès `minXp`. Un jour manqué utilise
 * automatiquement un gel s'il en reste (la série continue sans augmenter), sinon la série repart à zéro.
 * Aujourd'hui, pas encore validé, ne casse jamais la série.
 */
export function computeStreak(dayXp: Map<string, number>, now: Date, minXp: number | ((key: string) => number) = STREAK_MIN_XP, bought: string[] = []): StreakState {
  const minOf = typeof minXp === 'function' ? minXp : () => minXp
  return computeStreakFrom([...dayXp.entries()].filter(([k, xp]) => xp >= minOf(k)).map(([k]) => k), now, bought)
}

/** Même calcul à partir des jours déjà validés (XP avant la bascule aux minutes, temps actif ensuite). */
export function computeStreakFrom(validDays: Iterable<string>, now: Date, bought: string[] = []): StreakState {
  const days = [...validDays].sort()
  const today = dayKey(now)
  // Gels achetés (jour d'achat) : disponibles à partir du lendemain, utilisés après les gels gagnés.
  const buys = [...bought].sort()
  const st: StreakState = { streak: 0, freezes: 0, record: 0, todayValidated: false, frozenDays: [], yesterday: 'rien', lostStreak: 0, boughtLeft: buys.length }
  if (!days.length) return st
  let spare = 0
  let nextBuy = 0
  st.boughtLeft = 0
  const yesterdayKey = dayKey(addDays(startOfDay(now), -1))
  const ok = new Set(days)
  const [y, m, d] = days[0].split('-').map(Number)
  for (let cur = new Date(y, m - 1, d); dayKey(cur) <= today; cur = addDays(cur, 1)) {
    const k = dayKey(cur)
    while (nextBuy < buys.length && buys[nextBuy] < k) { spare++; nextBuy++ }
    if (ok.has(k)) {
      if (st.streak === 0) st.runStart = k
      st.streak++
      if (st.streak % FREEZE_EVERY === 0 && st.freezes < FREEZE_MAX) st.freezes++
      st.record = Math.max(st.record, st.streak)
      if (k === today) st.todayValidated = true
      if (k === yesterdayKey) st.yesterday = 'valide'
    } else if (k === today) {
      break
    } else if (st.streak > 0 && (st.freezes > 0 || spare > 0)) {
      if (st.freezes > 0) st.freezes--
      else spare--
      st.frozenDays.push(k)
      if (k === yesterdayKey) st.yesterday = 'gel'
    } else {
      if (k === yesterdayKey && st.streak > 0) { st.yesterday = 'perdue'; st.lostStreak = st.streak }
      st.streak = 0
      st.runStart = undefined
    }
  }
  st.boughtLeft = spare + (buys.length - nextBuy)
  return st
}
