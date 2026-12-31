// Progression (M0 à M3) : statistiques, journal d'erreurs regroupé, objectifs CECR « je peux… ».
// Logique pure, testée dans tests/progress.test.ts.
import type { CefrLevel } from './content-types'
import { tx, type Localized } from './langs'
import { t, type MessageKey } from '../i18n'
import { itemStatus } from './cards-list'
import type { GrammarIndex } from './grammar'
import type { CardItem } from './packs'
import { findCloze, normalize, themeLabel, type QuizKind } from './quiz'
import { startOfDay } from './queue'
import { isNew, Rating, State, type ReviewLogEntry, type StoredCard } from './srs'

const DAY = 86_400_000

// ————— Périodes —————

export type Period = '7j' | '30j' | 'tout'
/** Périodes proposées, dans l'ordre d'affichage (leurs libellés : `periodOptions()` dans i18n/helpers). */
export const PERIOD_IDS: Period[] = ['7j', '30j', 'tout']

/** Début de la période (minuit local), ou undefined pour « Tout ». */
export function periodStart(period: Period, now: Date): Date | undefined {
  if (period === 'tout') return undefined
  const s = startOfDay(now)
  s.setDate(s.getDate() - (period === '7j' ? 6 : 29))
  return s
}

function inPeriod(d: Date, start: Date | undefined): boolean {
  return !start || d.getTime() >= start.getTime()
}

// ————— M1 · Statistiques —————

export interface Bar {
  /** Début du jour (ou de la semaine pour « Tout »). */
  start: Date
  /** Cartes distinctes révisées (le même compte que l'objectif du jour). */
  count: number
  /** Étiquette courte sous la barre (vide si trop de barres). */
  label: string
  goalReached: boolean
}

const dayLetters = () => t('initialesJours.semaine').split(' ')

/** Nombre de cartes distinctes révisées par jour (clé = minuit local, en ms). */
function distinctPerDay(log: Pick<ReviewLogEntry, 'cardId' | 'reviewedAt'>[]): Map<number, Set<string>> {
  const m = new Map<number, Set<string>>()
  for (const l of log) {
    const k = startOfDay(l.reviewedAt).getTime()
    const s = m.get(k) ?? new Set<string>()
    s.add(l.cardId)
    m.set(k, s)
  }
  return m
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/**
 * Barres « cartes révisées » : une par jour sur 7 ou 30 jours, une par semaine pour « Tout ».
 * Le compte par jour est celui de l'objectif du jour (cartes distinctes), décision du 2026-12-09.
 */
export function reviewBars(log: Pick<ReviewLogEntry, 'cardId' | 'reviewedAt'>[], period: Period, goal: number, now: Date): Bar[] {
  const perDay = distinctPerDay(log)
  const today = startOfDay(now)
  if (period !== 'tout') {
    const n = period === '7j' ? 7 : 30
    const initiales = dayLetters()
    return Array.from({ length: n }, (_, i) => {
      const start = addDays(today, i - n + 1)
      const count = perDay.get(start.getTime())?.size ?? 0
      return { start, count, label: n === 7 ? initiales[start.getDay()] : '', goalReached: count >= goal }
    })
  }
  // « Tout » : semaines (lundi → dimanche) depuis la première révision, 52 au plus.
  const first = Math.min(...perDay.keys(), today.getTime())
  const monday = (d: Date) => addDays(d, -((d.getDay() + 6) % 7))
  let start = monday(new Date(first))
  const lastMonday = monday(today)
  const bars: Bar[] = []
  while (start.getTime() <= lastMonday.getTime()) {
    let count = 0
    for (let i = 0; i < 7; i++) count += perDay.get(addDays(start, i).getTime())?.size ?? 0
    bars.push({ start, count, label: '', goalReached: false })
    start = addDays(start, 7)
  }
  return bars.slice(-52)
}

/** Jours de la période où l'objectif est atteint (7 ou 30 jours seulement). */
export function goalDays(bars: Bar[]): number {
  return bars.filter((b) => b.goalReached).length
}

/**
 * Rétention : part des cartes retrouvées (note autre que « À revoir ») quand elles arrivent à échéance.
 * Seules les révisions de cartes déjà apprises (état Révision) comptent. undefined si aucune.
 */
export function retention(log: Pick<ReviewLogEntry, 'reviewedAt' | 'rating' | 'stateBefore'>[], start?: Date): number | undefined {
  const { reviewed, recalled } = retentionCounts(log, start)
  return reviewed ? recalled / reviewed : undefined
}

/** Révisions de cartes déjà apprises sur la période, et combien ont été retrouvées (explication K2). */
export function retentionCounts(log: Pick<ReviewLogEntry, 'reviewedAt' | 'rating' | 'stateBefore'>[], start?: Date): { reviewed: number; recalled: number } {
  const rel = log.filter((l) => l.stateBefore === State.Review && inPeriod(l.reviewedAt, start))
  return { reviewed: rel.length, recalled: rel.filter((l) => l.rating !== Rating.Again).length }
}

/** Pause minimale (jours) pour qu'un rappel compte comme « mémorisation durable ». */
export const LONG_PAUSE_DAYS = 21

/**
 * Rappels après une longue pause : révisions d'une carte déjà apprise, faites au moins 21 jours après sa révision précédente.
 * C'est le vrai test de la mémoire (un mot revu hier est facile). `start` borne la période de la révision, pas de la précédente.
 */
export function longPauseCounts(log: Pick<ReviewLogEntry, 'cardId' | 'reviewedAt' | 'rating' | 'stateBefore'>[], start?: Date): { reviewed: number; recalled: number } {
  const last = new Map<string, Date>()
  let reviewed = 0
  let recalled = 0
  for (const l of [...log].sort((a, b) => a.reviewedAt.getTime() - b.reviewedAt.getTime())) {
    const prev = last.get(l.cardId)
    last.set(l.cardId, l.reviewedAt)
    if (!prev || l.stateBefore !== State.Review || !inPeriod(l.reviewedAt, start)) continue
    if ((l.reviewedAt.getTime() - prev.getTime()) / 86_400_000 < LONG_PAUSE_DAYS) continue
    reviewed++
    if (l.rating !== Rating.Again) recalled++
  }
  return { reviewed, recalled }
}

export interface AttemptLike {
  itemId: string
  exercise: string
  correct: boolean
  answer?: string
  expected?: string
  verdict?: 'juste' | 'presque' | 'faux'
  at: Date
}

/** Taux de réussite aux quiz et exercices (« presque juste » compte comme réussi). undefined si aucun. */
export function successRate(attempts: Pick<AttemptLike, 'correct' | 'at'>[], start?: Date): number | undefined {
  const rel = attempts.filter((a) => inPeriod(a.at, start))
  if (!rel.length) return undefined
  return rel.filter((a) => a.correct).length / rel.length
}

export interface StateCounts { nouvelles: number; enCours: number; maitrisees: number }

/** Mots par état : nouveaux, en cours (dont à revoir et points faibles), maîtrisés. Les suspendus sont à part. */
export function cardsByState(cards: StoredCard[], liveItems: Set<string>, now: Date): StateCounts & { suspendues: number } {
  const byItem = new Map<string, StoredCard[]>()
  for (const c of cards) {
    if (!liveItems.has(c.itemId)) continue
    byItem.set(c.itemId, [...(byItem.get(c.itemId) ?? []), c])
  }
  const out = { nouvelles: 0, enCours: 0, maitrisees: 0, suspendues: 0 }
  for (const list of byItem.values()) {
    const s = itemStatus(list, now)
    if (s === 'nouvelle') out.nouvelles++
    else if (s === 'maitrisee') out.maitrisees++
    else if (s === 'suspendue') out.suspendues++
    else out.enCours++
  }
  return out
}

/** Mots déjà vus en révision (au moins une carte non nouvelle). */
export function wordsSeen(cards: StoredCard[], liveItems: Set<string>): number {
  return new Set(cards.filter((c) => liveItems.has(c.itemId) && !isNew(c)).map((c) => c.itemId)).size
}

/** Pourcentage arrondi pour l'affichage (« 89 % »), ou « — ». */
export function pct(x: number | undefined): string {
  return x === undefined ? '—' : `${Math.round(x * 100)} %`
}

// ————— M3 · Journal d'erreurs —————

/** Points de grammaire reconnus à partir des tags `gram:*` des packs. */
const GRAM_KEYS: Record<string, MessageKey> = {
  reflechi: 'erreursMoteur.gramReflechi',
  'genre-neutre': 'erreursMoteur.gramGenreNeutre',
  'alternance-vocalique': 'erreursMoteur.gramAlternanceVocalique',
  'pluriel-irregulier': 'erreursMoteur.gramPlurielIrregulier',
  imperatif: 'erreursMoteur.gramImperatif',
  numeraux: 'erreursMoteur.gramNumeraux',
  'reprise-complement': 'erreursMoteur.gramRepriseComplement',
}
const gramLabel = (slug: string): string | undefined => (GRAM_KEYS[slug] ? t(GRAM_KEYS[slug]) : undefined)

/** Point travaillé par une forme fléchie (clés `forms` des packs) dans une phrase à trous. */
const FORM_GROUPS: Record<string, { id: string; key: MessageKey }> = {
  sgDef: { id: 'forme:article-defini', key: 'erreursMoteur.formeArticleDefini' },
  plDef: { id: 'forme:article-defini', key: 'erreursMoteur.formeArticleDefini' },
  pl: { id: 'forme:pluriel', key: 'erreursMoteur.formePluriel' },
  f: { id: 'forme:accord-adjectif', key: 'erreursMoteur.formeAccordAdjectif' },
  fPl: { id: 'forme:accord-adjectif', key: 'erreursMoteur.formeAccordAdjectif' },
  mPl: { id: 'forme:accord-adjectif', key: 'erreursMoteur.formeAccordAdjectif' },
  prez1sg: { id: 'forme:present', key: 'erreursMoteur.formePresent' },
  prez3sg: { id: 'forme:present', key: 'erreursMoteur.formePresent' },
  participiu: { id: 'forme:participe', key: 'erreursMoteur.formeParticipe' },
}

/** Libellés des temps (mêmes que src/engine/conj.ts, sans import circulaire). */
const CONJ_TENSE_KEYS: Record<string, MessageKey> = {
  prezent: 'erreursMoteur.tempsPrezent', perfectCompus: 'erreursMoteur.tempsPerfectCompus', imperfect: 'erreursMoteur.tempsImperfect', viitor: 'erreursMoteur.tempsViitor',
  conjunctiv: 'erreursMoteur.tempsConjunctiv', imperativ: 'erreursMoteur.tempsImperativ', conditional: 'erreursMoteur.tempsConditional',
}

/** Exercices de production (où une erreur peut venir de la grammaire, pas seulement du sens). */
const PRODUCTION: string[] = ['taper', 'trous', 'ordre']

export interface ErrorGroup {
  /** `gram:<tag>`, `forme:<point>`, `diacritiques`, `ordre`, `vocab:<thème>` */
  id: string
  label: string
  /** Nature du groupe, pour l'ordre d'affichage et l'entraînement. */
  nature: 'grammaire' | 'diacritiques' | 'vocabulaire'
  count: number
  /** Deux exemples récents : réponse donnée → réponse attendue. */
  examples: { wrong: string; right: string }[]
  itemIds: string[]
  /** Types d'exercice conseillés pour « S'entraîner dessus ». */
  kinds: QuizKind[]
  lastAt: Date
  /** Erreurs d'exercices de grammaire : la leçon à refaire (« S'entraîner dessus » ouvre ses exercices). */
  lessonId?: string
}

/** Clé de forme travaillée par la phrase à trous de cet élément (sgDef, pl…), si c'est une forme fléchie. */
export function clozeFormKey(item: CardItem): string | undefined {
  if (item.type !== 'vocab' || !item.forms) return undefined
  const cloze = findCloze(item)
  if (!cloze) return undefined
  const w = normalize(cloze.word)
  for (const [k, f] of Object.entries(item.forms)) {
    if (normalize(f) === w || normalize(f.split(/\s+/).at(-1) ?? f) === w) return k
  }
  return undefined
}

/** Réponse attendue quand la tentative ne l'a pas gardée (tentatives d'avant la v0.6). */
export function expectedFor(item: CardItem, exercise: string): string | undefined {
  if (exercise === 'qcm-rec') return item.fr
  if (exercise === 'trous') return findCloze(item)?.word
  if (exercise === 'ordre') return undefined
  return item.text
}

function themeOf(item: CardItem): string {
  return item.tags.find((t) => t.startsWith('theme:'))?.slice(6) ?? 'divers'
}

/**
 * Le point auquel rattacher une erreur. Un seul groupe par erreur, par priorité :
 * diacritiques manquants → forme fléchie de la phrase à trous → tag `gram:*` (exercice de production)
 * → ordre des mots → vocabulaire du thème.
 */
export function classifyError(item: CardItem, exercise: string, verdict: 'presque' | 'faux'): Omit<ErrorGroup, 'count' | 'examples' | 'itemIds' | 'lastAt'> {
  if (verdict === 'presque') return { id: 'diacritiques', label: t('erreursMoteur.diacritiques'), nature: 'diacritiques', kinds: ['taper', 'trous'] }
  if (exercise === 'trous') {
    const key = clozeFormKey(item)
    const g = key && FORM_GROUPS[key]
    if (g) {
      // Un pluriel raté sur un nom à alternance ou irrégulier : on garde le point le plus précis.
      const precise = key === 'pl' && item.tags.find((t) => t === 'gram:alternance-vocalique' || t === 'gram:pluriel-irregulier')
      if (precise) return { id: precise, label: gramLabel(precise.slice(5)) ?? '', nature: 'grammaire', kinds: ['trous', 'taper'] }
      return { id: g.id, label: t(g.key), nature: 'grammaire', kinds: ['trous'] }
    }
  }
  if (PRODUCTION.includes(exercise)) {
    const tag = item.tags.find((tg) => tg.startsWith('gram:') && GRAM_KEYS[tg.slice(5)])
    if (tag) return { id: tag, label: gramLabel(tag.slice(5)) ?? '', nature: 'grammaire', kinds: ['taper', 'trous', 'ordre'] }
    if (exercise === 'ordre') return { id: 'ordre', label: t('erreursMoteur.ordre'), nature: 'grammaire', kinds: ['ordre'] }
  }
  const theme = themeOf(item)
  return { id: `vocab:${theme}`, label: t('erreursMoteur.vocabulaire', { theme: themeLabel(theme) }), nature: 'vocabulaire', kinds: [] }
}

/** Verdict d'une tentative : champ `verdict` depuis la v0.6, sinon déduit de `correct` (les « presque » d'avant sont perdus). */
function verdictOf(a: AttemptLike): 'juste' | 'presque' | 'faux' {
  return a.verdict ?? (a.correct ? 'juste' : 'faux')
}

/**
 * Journal d'erreurs (M3) : erreurs de quiz de la période, regroupées par point.
 * Ordre : grammaire et diacritiques d'abord, puis vocabulaire ; à nature égale, le plus d'erreurs d'abord.
 */
export function groupErrors(attempts: AttemptLike[], items: Map<string, CardItem>, start?: Date, verbs?: Map<string, { id: string; inf: string }>, grammar?: GrammarIndex): ErrorGroup[] {
  const groups = new Map<string, ErrorGroup>()
  const sorted = [...attempts].sort((a, b) => b.at.getTime() - a.at.getTime())
  for (const a of sorted) {
    const v = verdictOf(a)
    if (v === 'juste' || !inPeriod(a.at, start)) continue
    const lessonId = grammar?.lessonOfExercise.get(a.itemId)
    const lesson = lessonId ? grammar!.lessonById.get(lessonId) : undefined
    if (lesson) {
      // Exercice de grammaire : regroupé par leçon (les diacritiques gardent leur propre groupe).
      const c: Omit<ErrorGroup, 'count' | 'examples' | 'itemIds' | 'lastAt'> = v === 'presque'
        ? { id: 'diacritiques', label: t('erreursMoteur.diacritiques'), nature: 'diacritiques', kinds: ['taper', 'trous'] }
        : { id: `lecon:${lesson.id}`, label: tx(lesson.title), nature: 'grammaire', kinds: [], lessonId: lesson.id }
      const g = groups.get(c.id) ?? { ...c, count: 0, examples: [], itemIds: [], lastAt: a.at }
      g.count++
      const right = a.expected
      const wrong = a.answer?.trim()
      if (right && wrong && g.examples.length < 2 && !g.examples.some((e) => e.right === right)) g.examples.push({ wrong, right })
      groups.set(c.id, g)
      continue
    }
    // Conjugaisons (v0.7) : exercice `conj-<mode>:<temps>`, un groupe par temps ; les diacritiques gardent leur groupe.
    const conj = a.exercise.match(/^conj-[a-z]+:(\w+)$/)
    if (conj && verbs?.has(a.itemId)) {
      const label = CONJ_TENSE_KEYS[conj[1]] ? t(CONJ_TENSE_KEYS[conj[1]]) : conj[1]
      const c = v === 'presque'
        ? { id: 'diacritiques', label: t('erreursMoteur.diacritiques'), nature: 'diacritiques' as const, kinds: ['taper', 'trous'] as QuizKind[] }
        : { id: `conj:${conj[1]}`, label: t('erreursMoteur.conjugaison', { temps: label }), nature: 'grammaire' as const, kinds: [] as QuizKind[] }
      const g = groups.get(c.id) ?? { ...c, count: 0, examples: [], itemIds: [], lastAt: a.at }
      g.count++
      if (!g.itemIds.includes(a.itemId)) g.itemIds.push(a.itemId)
      const wrong = a.answer?.trim()
      if (a.expected && wrong && g.examples.length < 2 && !g.examples.some((e) => e.right === a.expected)) g.examples.push({ wrong, right: a.expected })
      groups.set(c.id, g)
      continue
    }
    const item = items.get(a.itemId)
    if (!item || item.deprecated) continue
    const c = classifyError(item, a.exercise, v)
    const g = groups.get(c.id) ?? { ...c, count: 0, examples: [], itemIds: [], lastAt: a.at }
    g.count++
    if (!g.itemIds.includes(item.id)) g.itemIds.push(item.id)
    const right = a.expected ?? expectedFor(item, a.exercise)
    const wrong = a.answer?.trim()
    if (right && wrong && g.examples.length < 2 && !g.examples.some((e) => e.right === right)) g.examples.push({ wrong, right })
    groups.set(c.id, g)
  }
  const rank = { grammaire: 0, diacritiques: 0, vocabulaire: 1 }
  return [...groups.values()].sort((a, b) => rank[a.nature] - rank[b.nature] || b.count - a.count || b.lastAt.getTime() - a.lastAt.getTime())
}

// ————— M2 · Objectifs CECR —————

export type CanDoSkill = 'conversation' | 'ecoute' | 'lecture' | 'ecrit'
export const SKILL_ORDER: CanDoSkill[] = ['conversation', 'ecoute', 'lecture', 'ecrit']

/** Critère mesurable : part des mots d'un thème maîtrisés (intervalle ≥ 21 jours). */
export interface ThemeCriterion { kind: 'theme'; theme: string; ratio: number }
export type CanDoCriterion = ThemeCriterion

export interface CanDoGoal {
  /** ID stable `cando.<niveau>.<slug>` (jamais réutilisé). */
  id: string
  level: Extract<CefrLevel, 'B1' | 'B2' | 'C1'>
  skill: CanDoSkill
  text: Localized
  auto?: CanDoCriterion
}

export interface CanDoState { id: string; at: Date; by?: 'app' | 'moi'; off?: boolean }

/** Coché = une entrée non décochée. Une entrée sans `by` (sauvegarde ancienne) compte comme cochée par moi. */
export function isChecked(s: CanDoState | undefined): boolean {
  return !!s && !s.off
}

/** Part des mots du thème maîtrisés (mots non retirés qui ont des cartes). */
/**
 * Maîtrise des thèmes, calculée sur un index construit une seule fois (thème → mots, mot → cartes) : le calcul thème par thème
 * relisait tous les mots et toutes les cartes à chaque thème (≈ 40 thèmes × 10 000 mots × 4 000 cartes au lancement).
 */
export function themeMasteryIndex(items: Map<string, CardItem>, cards: StoredCard[], now: Date) {
  const idsByTheme = new Map<string, string[]>()
  for (const it of items.values()) {
    if (it.deprecated) continue
    for (const tag of it.tags) {
      if (!tag.startsWith('theme:')) continue
      const theme = tag.slice(6)
      const list = idsByTheme.get(theme)
      if (list) list.push(it.id)
      else idsByTheme.set(theme, [it.id])
    }
  }
  const byItem = new Map<string, StoredCard[]>()
  for (const c of cards) {
    const list = byItem.get(c.itemId)
    if (list) list.push(c)
    else byItem.set(c.itemId, [c])
  }
  return {
    /** Thèmes présents (hors mots retirés). */
    themes: () => [...idsByTheme.keys()],
    /** Nombre de mots du thème. */
    count: (theme: string) => idsByTheme.get(theme)?.length ?? 0,
    /** Part des mots du thème maîtrisés, entre 0 et 1. */
    mastery(theme: string): number {
      const ids = idsByTheme.get(theme)
      if (!ids?.length) return 0
      return ids.filter((id) => byItem.has(id) && itemStatus(byItem.get(id)!, now) === 'maitrisee').length / ids.length
    },
  }
}

export function themeMastery(theme: string, items: Map<string, CardItem>, cards: StoredCard[], now: Date): number {
  return themeMasteryIndex(items, cards, now).mastery(theme)
}

export function criterionMet(c: CanDoCriterion, items: Map<string, CardItem>, cards: StoredCard[], now: Date, index = themeMasteryIndex(items, cards, now)): boolean {
  return index.mastery(c.theme) >= c.ratio
}

/**
 * Objectifs que l'app doit cocher maintenant : critère atteint, et aucune entrée existante.
 * L'app ne décoche jamais (garde-fou : rien de culpabilisant) et ne recoche pas ce que Léo a décoché.
 */
export function newlyMet(goals: CanDoGoal[], states: Map<string, CanDoState>, items: Map<string, CardItem>, cards: StoredCard[], now: Date): string[] {
  const index = themeMasteryIndex(items, cards, now)
  return goals.filter((g) => g.auto && !states.has(g.id) && criterionMet(g.auto, items, cards, now, index)).map((g) => g.id)
}

/** Nouvel état après un appui sur la case : Léo a toujours le dernier mot. */
export function toggleState(prev: CanDoState | undefined, id: string, now: Date): CanDoState {
  return isChecked(prev) ? { id, at: now, by: 'moi', off: true } : { id, at: now, by: 'moi' }
}

export function levelProgress(goals: CanDoGoal[], states: Map<string, CanDoState>, level: CanDoGoal['level']): { done: number; total: number } {
  const list = goals.filter((g) => g.level === level)
  return { done: list.filter((g) => isChecked(states.get(g.id))).length, total: list.length }
}

/** Contrôle du fichier d'objectifs : IDs uniques et bien formés, niveaux et compétences connus, thèmes existants. */
export function validateCanDo(goals: CanDoGoal[], themes: Set<string>): string[] {
  const errs: string[] = []
  const seen = new Set<string>()
  for (const g of goals) {
    if (seen.has(g.id)) errs.push(`ID en double : ${g.id}`)
    seen.add(g.id)
    if (!/^cando\.(b1|b2|c1)\.[a-z0-9-]+$/.test(g.id) || !g.id.startsWith(`cando.${g.level.toLowerCase()}.`)) errs.push(`ID mal formé : ${g.id}`)
    if (!['B1', 'B2', 'C1'].includes(g.level)) errs.push(`Niveau inconnu : ${g.id}`)
    if (!SKILL_ORDER.includes(g.skill)) errs.push(`Compétence inconnue : ${g.id}`)
    if (!tx(g.text).startsWith('Je peux ')) errs.push(`Formulation « Je peux… » attendue : ${g.id}`)
    if (g.auto && !themes.has(g.auto.theme)) errs.push(`Thème inconnu dans le critère : ${g.id}`)
    if (g.auto && !(g.auto.ratio > 0 && g.auto.ratio <= 1)) errs.push(`Seuil invalide : ${g.id}`)
  }
  return errs
}
