// Pages d'arrivée (v0.40) : quand en montrer une à l'ouverture de l'app, et laquelle. Logique pure, testée dans tests/arrivee.test.ts.
// VALIDÉ par Léo le 2026-12-17 : Retour dès 5 jours d'absence (3 tons) ; Série aux paliers 7/14/30/60/100 ; Cap en « mots appris »
// (25/50/100/250/500/1000) ; Revanche = verbe raté ≥ 3 fois en 30 jours puis réussi 2 jours différents. Ordre : Retour, Cap,
// Revanche, Série, après la page de fête. Les pages s'enchaînent (3 au plus par ouverture), sans bandeau d'accueil.
import type { WeekDay } from './celebration'
import type { StoredCard } from './srs'
import { isNew } from './srs'
import { dayKey, type StreakState } from './xp'

export const RETOUR_MIN_JOURS = 5
export const PALIERS_SERIE = [7, 14, 30, 60, 100] as const
export const CAPS_MOTS = [25, 50, 100, 250, 500, 1000] as const
export const MAX_PAGES = 3
export const REVANCHE_FENETRE_JOURS = 30
export const REVANCHE_MIN_RATES = 3
export const THEME_MIN_MOTS = 10
export const THEME_RATIO = 0.8
export const FACILES = 5

/** Ton du Retour : doux (5-13 j), « dor » (14-29 j), « tout est à sa place » (30 j et plus). La scène animée du 2026-12-23 n'a qu'un texte : le ton est gardé pour une variante future. */
export type RetourTon = 'a' | 'b' | 'c'

export interface ArriveeRevanche { verbId: string; tense: string; day: string; /** Les 5 derniers essais, du plus ancien au plus récent (true = réussi). */ essais: boolean[] }
export interface ArriveeTheme { id: string; label: string; pct: number }

export type ArriveePage =
  | { kind: 'retour'; key: string; marks: string[]; ton: RetourTon }
  /** Gel (v0.41) : la série a tenu grâce à `jours` gel(s) ; l'écran gèle, il casse quand les 100 XP du jour sont atteints. */
  | { kind: 'gel'; key: string; marks: string[]; jours: number; streak: number }
  | { kind: 'cap'; key: string; marks: string[]; cap: number; maitrises: number; theme?: ArriveeTheme }
  | { kind: 'revanche'; key: string; marks: string[]; verbId: string; tense: string; day: string; essais: boolean[] }
  | { kind: 'serie'; key: string; marks: string[]; palier: number; streak: number; total: number; semaine: number; record: number; week: WeekDay[] }

export interface ArriveeInput {
  now: Date
  /** Dernier jour (AAAA-MM-JJ) avec de l'activité avant aujourd'hui ; absent = jamais. */
  lastActiveDay?: string
  /** XP déjà gagnée aujourd'hui : un Retour ne s'ouvre qu'avant la première séance du jour. */
  todayXp: number
  streak: StreakState
  /** Jours validés (≥ 100 XP) : pour le total de jours. */
  doneDays: string[]
  /** Les 7 derniers jours (aujourd'hui en dernier) : « x sur 7 » et la rangée de la page de série. */
  week: WeekDay[]
  learned: number
  maitrises: number
  themes: ArriveeTheme[]
  revanches: ArriveeRevanche[]
  /** Pages déjà montrées (clés sans préfixe). */
  seen: Set<string>
  /** Date de la dernière Revanche montrée. */
  lastRevancheAt?: Date
}

/** Jours gelés d'affilée jusqu'à hier compris (0 si hier n'a pas été sauvé par un gel). */
export function joursGeles(frozenDays: string[], yesterday: string): number {
  const f = new Set(frozenDays)
  let n = 0
  for (let k = yesterday; f.has(k); k = dayKey(addDays(new Date(`${k}T12:00:00`), -1))) n++
  return n
}

export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number)
  const [y2, m2, d2] = b.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000)
}

/** Jours complets sans aucune activité entre le dernier jour actif et aujourd'hui. */
export function joursAbsence(lastActiveDay: string | undefined, today: string): number {
  return lastActiveDay ? Math.max(0, daysBetween(lastActiveDay, today) - 1) : 0
}

export function retourTon(absence: number): RetourTon | undefined {
  if (absence < RETOUR_MIN_JOURS) return undefined
  return absence < 14 ? 'a' : absence < 30 ? 'b' : 'c'
}

export function palierSerie(streak: number): number | undefined {
  return [...PALIERS_SERIE].reverse().find((p) => streak >= p)
}

export function capMots(learned: number): number | undefined {
  return [...CAPS_MOTS].reverse().find((c) => learned >= c)
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function arrivees(i: ArriveeInput): ArriveePage[] {
  const today = dayKey(i.now)
  const out: ArriveePage[] = []
  const first = i.learned === 0 && i.streak.streak === 0 && !i.lastActiveDay
  if (first) return out

  // Retour : avant la première séance du jour. Sinon, page Gel : hier sauvé par un gel et la journée pas encore validée.
  const ton = i.todayXp === 0 ? retourTon(joursAbsence(i.lastActiveDay, today)) : undefined
  const key = `retour:${i.lastActiveDay}`
  if (ton && !i.seen.has(key)) out.push({ kind: 'retour', key, marks: [key], ton })
  else if (!ton && i.streak.yesterday === 'gel' && !i.streak.todayValidated) {
    const hier = dayKey(addDays(i.now, -1))
    const k = `gel:${hier}`
    if (!i.seen.has(k)) out.push({ kind: 'gel', key: k, marks: [k], jours: Math.max(1, joursGeles(i.streak.frozenDays, hier)), streak: i.streak.streak })
  }

  // Cap : le plus haut cap non vu ; les plus bas sont marqués vus avec lui (première ouverture avec des données).
  const cap = capMots(i.learned)
  if (cap && !i.seen.has(`cap:${cap}`)) {
    const marks = CAPS_MOTS.filter((c) => c <= cap).map((c) => `cap:${c}`)
    out.push({ kind: 'cap', key: `cap:${cap}`, marks, cap, maitrises: i.maitrises })
  } else {
    // Thème maîtrisé : variante du Cap (au plus un à la fois).
    const th = i.themes.filter((t) => t.pct >= THEME_RATIO && !i.seen.has(`theme:${t.id}`)).sort((a, b) => b.pct - a.pct)[0]
    if (th) out.push({ kind: 'cap', key: `theme:${th.id}`, marks: [`theme:${th.id}`], cap: i.learned, maitrises: i.maitrises, theme: th })
  }

  // Revanche : une par jour au plus, jamais deux jours de suite, la plus récente.
  const hier = dayKey(addDays(i.now, -1))
  const last = i.lastRevancheAt ? dayKey(i.lastRevancheAt) : undefined
  if (last !== today && last !== hier) {
    const r = i.revanches
      .filter((x) => !i.seen.has(`revanche:${x.verbId}#${x.tense}:${x.day}`))
      .sort((a, b) => b.day.localeCompare(a.day))[0]
    if (r) {
      const key = `revanche:${r.verbId}#${r.tense}:${r.day}`
      out.push({ kind: 'revanche', key, marks: [key], verbId: r.verbId, tense: r.tense, day: r.day, essais: r.essais })
    }
  }

  // Série : seulement avant d'avoir validé la journée (La flamme fête déjà la validation).
  const pal = i.streak.todayValidated ? undefined : palierSerie(i.streak.streak)
  if (pal && i.streak.runStart && !i.seen.has(`serie:${pal}:${i.streak.runStart}`)) {
    const marks = PALIERS_SERIE.filter((p) => p <= pal).map((p) => `serie:${p}:${i.streak.runStart}`)
    out.push({
      kind: 'serie', key: `serie:${pal}:${i.streak.runStart}`, marks, palier: pal, streak: i.streak.streak,
      total: i.doneDays.length, semaine: i.week.filter((d) => d.statut === 'fait').length, record: i.streak.record, week: i.week,
    })
  }
  return out.slice(0, MAX_PAGES)
}

// ---------------------------------------------------------------- données

/** Mots appris : mots dont les cartes ont été réussies au moins 2 fois (note ≥ 2). */
export function motsAppris(log: { cardId: string; rating: number }[]): Set<string> {
  const n = new Map<string, number>()
  for (const l of log) {
    if (l.rating < 2) continue
    const id = l.cardId.replace(/#[^#]+$/, '')
    n.set(id, (n.get(id) ?? 0) + 1)
  }
  return new Set([...n].filter(([, c]) => c >= 2).map(([id]) => id))
}

export interface TentativeConj { itemId: string; tense: string; correct: boolean; at: Date }

/**
 * Revanches : un verbe à un temps raté au moins 3 fois (sur 2 jours au moins) dans les 30 jours avant sa première réussite
 * suivante, puis réussi 2 jours différents depuis son dernier échec. `day` est le jour de la 2e réussite.
 */
export function detecterRevanches(tentatives: TentativeConj[], now: Date, recentJours = 14): ArriveeRevanche[] {
  const by = new Map<string, TentativeConj[]>()
  for (const t of tentatives) by.set(`${t.itemId}|${t.tense}`, [...(by.get(`${t.itemId}|${t.tense}`) ?? []), t])
  const out: ArriveeRevanche[] = []
  const depuis = dayKey(addDays(now, -recentJours))
  for (const [k, list] of by) {
    list.sort((a, b) => a.at.getTime() - b.at.getTime())
    let lastFail = -1
    list.forEach((t, i) => { if (!t.correct) lastFail = i })
    if (lastFail < 0) continue
    const apres = list.slice(lastFail + 1).filter((t) => t.correct)
    const jours = [...new Set(apres.map((t) => dayKey(t.at)))].sort()
    if (jours.length < 2) continue
    const premiere = apres[0].at.getTime()
    const fenetre = premiere - REVANCHE_FENETRE_JOURS * 86_400_000
    const rates = list.slice(0, lastFail + 1).filter((t) => !t.correct && t.at.getTime() >= fenetre)
    if (rates.length < REVANCHE_MIN_RATES || new Set(rates.map((t) => dayKey(t.at))).size < 2) continue
    if (jours[1] < depuis) continue
    const [verbId, tense] = k.split('|')
    out.push({ verbId, tense, day: jours[1], essais: list.slice(-5).map((t) => t.correct) })
  }
  return out
}

/** Les 5 mots les mieux connus parmi ceux à revoir (jamais de nouveaux) : le Retour doux. Une seule carte par mot, la mieux connue des deux sens. */
export function cartesFaciles(cards: StoredCard[], now: Date, liveItems?: Set<string>, n = FACILES): StoredCard[] {
  const dejaPris = new Set<string>()
  return cards
    .filter((c) => !c.suspended && !c.leech && !isNew(c) && c.due.getTime() <= now.getTime() && (!liveItems || liveItems.has(c.itemId)))
    .sort((a, b) => b.stability - a.stability)
    .filter((c) => {
      if (dejaPris.has(c.itemId)) return false
      dejaPris.add(c.itemId)
      return true
    })
    .slice(0, n)
}
