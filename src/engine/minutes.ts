// Objectif du jour en MINUTES (5, 10, 15, 20) : réglage, répartition du budget entre les blocs de la session du jour,
// temps actif déduit de l'historique et série validée à la moitié du temps prévu. Logique pure, testée dans tests/minutes.test.ts.
//
// Principes :
// - l'XP n'est plus l'objectif : elle reste un score interne (rangs, voyage, combo) ;
// - le temps actif d'un jour se DÉDUIT de l'historique (révisions + tentatives), comme l'XP : rien à stocker, rien à migrer ;
// - un changement de rythme s'applique le LENDEMAIN : l'historique des réglages garde le jour d'effet, donc la session
//   et le seuil de série d'un jour passé ne changent jamais ;
// - tous les chiffres de durée sont des estimations : l'interface écrit « environ ».

/**
 * Les crans de l'objectif du jour : minutes et équivalent de l'ancien objectif en XP (écrans encore en XP).
 * Le cran 20 min n'est plus proposé (planche parcours4 : 5, 10, 15, 30) mais reste valide : un réglage déjà enregistré à 20
 * ne change jamais, ni pour les jours passés ni pour la suite (`legacy`). Au-delà de ~21 min, `CAPS` est atteint :
 * « Encore 5 mots » complète la session.
 */
import { oralOuvert } from './offre'
export const LADDER = [
  { minutes: 5, xp: 200 },
  { minutes: 10, xp: 400 },
  { minutes: 15, xp: 600 },
  { minutes: 20, xp: 900, legacy: true },
  { minutes: 30, xp: 1200 },
] as const
export type Minutes = (typeof LADDER)[number]['minutes']
/** Les crans proposés à l'apprenant (sans les crans hérités). */
export const MINUTES_CHOICES: readonly Minutes[] = LADDER.filter((l) => !('legacy' in l)).map((l) => l.minutes)
export const DEFAULT_MINUTES: Minutes = 10

/** Ancien objectif en XP équivalent à un cran de minutes. */
export function xpGoalFor(minutes: Minutes): number {
  return (LADDER.find((l) => l.minutes === minutes) ?? LADDER[1]).xp
}

/** À partir de ce jour (inclus), la série se valide au temps actif ; avant, elle reste calculée sur l'XP (jamais de série cassée). */
export const MINUTES_CUTOVER = '2026-12-23'

/** Un réglage et le premier jour où il s'applique (AAAA-MM-JJ). */
export interface MinutesSetting { from: string; value: number }

/** Ancien objectif en XP → minutes (200/400/600/900 XP ↔ 5/10/15/20 min, mêmes crans qu'avant). */
export function minutesFromXpGoal(goalXp: number | undefined): Minutes {
  if (!goalXp || goalXp <= 0) return DEFAULT_MINUTES
  if (goalXp === xpGoalFor(30)) return 30
  // Au-delà de 900 XP (ancien plafond), le repli reste 20 min : un profil ancien ne passe jamais à 30 sans l'avoir choisi.
  return (LADDER.filter((l) => l.minutes !== 30).find((l) => goalXp <= l.xp) ?? { minutes: 20 as const }).minutes
}

export function nearestMinutes(n: number): Minutes {
  return LADDER.map((l) => l.minutes as Minutes).reduce((best, m) => (Math.abs(m - n) < Math.abs(best - n) ? m : best))
}

/** Palier de départ gardé dans l'historique : date infiniment ancienne, valeur dérivée de l'ancien objectif en XP. */
export const BASE_FROM = '0000-00-00'

/** Historique avec son palier de départ figé : plus aucun changement de `dailyGoalXp` ne peut ensuite bouger les jours passés. */
export function frozenHistory(profile: { dailyMinutes?: MinutesSetting[]; dailyGoalXp?: number }): MinutesSetting[] {
  const h = profile.dailyMinutes ?? []
  return h.some((s) => s.from === BASE_FROM) ? h : [{ from: BASE_FROM, value: minutesFromXpGoal(profile.dailyGoalXp) }, ...h]
}

/** Minutes du jour `day` : dernier réglage dont le jour d'effet est passé ; sinon dérivé de l'ancien objectif en XP. */
export function minutesFor(profile: { dailyMinutes?: MinutesSetting[]; dailyGoalXp?: number }, day: string): Minutes {
  const hit = (profile.dailyMinutes ?? []).filter((s) => s.from <= day).reduce<MinutesSetting | undefined>((best, s) => (!best || s.from >= best.from ? s : best), undefined)
  return hit ? nearestMinutes(hit.value) : minutesFromXpGoal(profile.dailyGoalXp)
}

function nextDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  const x = new Date(y, m - 1, d + 1)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

/**
 * Ajoute un réglage. `current` = minutes en vigueur aujourd'hui. Par défaut le changement s'applique dès demain
 * (un changement déjà prévu est remplacé ; revenir à `current` l'annule). `immediate` (premier choix à l'installation)
 * l'applique dès aujourd'hui.
 */
export function withMinutes(history: MinutesSetting[] | undefined, value: Minutes, today: string, opts: { current: Minutes; immediate?: boolean }): MinutesSetting[] {
  const kept = (history ?? []).filter((s) => s.from <= today && !(opts.immediate && s.from === today))
  if (opts.immediate) return [...kept, { from: today, value }]
  return value === opts.current ? kept : [...kept, { from: nextDay(today), value }]
}

// ————— Répartition du budget —————

/** Durées estimées, en secondes (chiffres de départ, à affiner avec les temps mesurés). */
export const SEC = {
  card: 25,
  exercise: 40,
  compr: 20,
  parlerLine: 30,
  /** Scène (écoute puis lecture) et bilan : durées fixes. */
  scene: 30,
  bilan: 10,
} as const

export interface MinutesPlan {
  minutes: number
  /** Cartes dues de l'échauffement. */
  due: number
  /** Mots nouveaux de la scène. */
  fresh: number
  exercises: number
  compr: number
  parlerLines: number
  /** Durée estimée du plan, en secondes. */
  seconds: number
}

/** Plafonds par bloc : au-delà, c'est « Encore 5 mots » qui prend le relais. */
export const CAPS = {
  due: 20, fresh: 5, exercises: 15, compr: 3,
  /** Répliques à répéter à voix haute : avec Plus seulement. */
  get parlerLines() { return oralOuvert() ? 2 : 0 },
}
/** Part de chaque bloc dans le temps variable (cartes dues, exercices, compréhension, parler). */
const SHARE = { due: 0.35, exercises: 0.45, compr: 0.1, parlerLines: 0.1 } as const
const COST = { due: SEC.card, exercises: SEC.exercise, compr: SEC.compr, parlerLines: SEC.parlerLine } as const
type Block = keyof typeof SHARE

/** Mots nouveaux selon le budget : 3 jusqu'à 7 min, 4 jusqu'à 12, puis 5. */
export function freshFor(minutes: number): number {
  return minutes <= 7 ? 3 : minutes <= 12 ? 4 : CAPS.fresh
}

export function planSeconds(p: Pick<MinutesPlan, 'due' | 'exercises' | 'compr' | 'parlerLines'>): number {
  return SEC.scene + SEC.bilan + p.due * SEC.card + p.exercises * SEC.exercise + p.compr * SEC.compr + p.parlerLines * SEC.parlerLine
}

/**
 * Répartit le budget entre les blocs : on ajoute, un par un, le bloc le plus en retard sur sa part du temps variable,
 * tant que le total reste dans le budget (à la moitié d'une unité près). Compréhension a au moins 1, parler aussi s'il est ouvert.
 */
export function planMinutes(minutes: number): MinutesPlan {
  const budget = minutes * 60
  const p = { due: 0, exercises: 0, compr: 1, parlerLines: Math.min(1, CAPS.parlerLines) }
  const spent = (b: Block) => p[b] * COST[b]
  const blocks = Object.keys(SHARE) as Block[]
  for (;;) {
    const open = blocks.filter((b) => p[b] < CAPS[b])
    if (!open.length) break
    open.sort((a, b) => spent(a) / SHARE[a] - spent(b) / SHARE[b])
    // Premier bloc ouvert dont l'ajout tient dans le budget.
    const pick = open.find((b) => planSeconds(p) + COST[b] <= budget + COST[b] / 2)
    if (!pick) break
    p[pick]++
  }
  return { minutes, fresh: freshFor(minutes), ...p, seconds: planSeconds(p) }
}

// ————— Temps actif —————

/** Un geste d'étude daté (révision ou tentative) ; `ms` = temps de réflexion s'il est connu. */
export interface StudyStamp { at: number; ms?: number }
/** Au-delà de cet écart entre deux gestes, on considère que l'apprenant a fait une pause. */
export const IDLE_CAP_S = 90
/** Durée comptée pour un geste isolé quand on n'en connaît pas la durée. */
export const FIRST_S = 25

/** Secondes d'un geste : l'écart avec le précédent, ou son temps de réflexion après une pause. */
export function gestureSeconds(s: StudyStamp, prev?: StudyStamp): number {
  const gap = prev ? (s.at - prev.at) / 1000 : Infinity
  return gap <= IDLE_CAP_S ? Math.max(0, gap) : Math.min(IDLE_CAP_S, s.ms ? s.ms / 1000 : FIRST_S)
}

/**
 * Temps actif d'une série de gestes d'une journée, en secondes : chaque geste compte l'écart avec le précédent,
 * plafonné à IDLE_CAP_S (une pause longue ne compte pas) ; le premier geste d'une série compte son temps de réflexion
 * (ou FIRST_S).
 */
export function activeSeconds(stamps: StudyStamp[]): number {
  const sorted = [...stamps].sort((a, b) => a.at - b.at)
  let total = 0
  sorted.forEach((x, i) => (total += gestureSeconds(x, sorted[i - 1])))
  return Math.round(total)
}

/** Temps actif par jour (clé AAAA-MM-JJ), à partir des gestes de toute l'historique. */
export function activeSecondsByDay(stamps: StudyStamp[], key: (d: Date) => string): Map<string, number> {
  const byDay = new Map<string, StudyStamp[]>()
  for (const s of stamps) {
    const k = key(new Date(s.at))
    const l = byDay.get(k) ?? []
    l.push(s)
    byDay.set(k, l)
  }
  return new Map([...byDay].map(([k, l]) => [k, activeSeconds(l)]))
}

// ————— Série à mi-temps —————

/** Secondes d'activité qui valident la série d'un jour : la moitié du temps prévu. */
export function streakSeconds(minutes: number): number {
  return (minutes * 60) / 2
}

/**
 * Jour validé pour la série. Avant MINUTES_CUTOVER : XP au seuil d'alors (`xpValid`, calculé par l'appelant).
 * Ensuite : temps actif ≥ moitié des minutes prévues ce jour-là.
 */
export function dayValidated(day: string, seconds: number, minutes: number, xpValid: boolean): boolean {
  if (day < MINUTES_CUTOVER) return xpValid
  return seconds >= streakSeconds(minutes)
}
