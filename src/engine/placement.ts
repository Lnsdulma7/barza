// Test de positionnement (écrans O4 et O5) et règles du premier lancement. Logique pure, testée.
// Barème (avis, documenté dans le journal des décisions) : taux de réussite par niveau CECR,
// « Je ne sais pas » compte comme une erreur, un bloc passé (ou sans voix) ne compte pas.

import { shuffle } from './quiz'
import { tx, type Localized } from './langs'
import { t } from '../i18n'
import { langOfPlacement } from './placement-lang'

/** Niveaux du CECR du test : le test roumain va de B1 à C1, le test anglais de A1 à B2. */
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1']

/** Langues d'interface qui ont leurs propres choix : `answerEs`, `distractorsEs`, `es` (phrase d'aide)… (l'anglais garde `answerEn`…). */
const GLOSS_UI = ['es', 'de', 'it', 'ru', 'pl'] as const
type GlossUi = (typeof GLOSS_UI)[number]
type Cap = Capitalize<GlossUi>
type Glossed = { [K in `answer${Cap}`]?: string } & { [K in `distractors${Cap}`]?: string[] } & { [K in GlossUi]?: string }

export interface PlacementQuestion extends Glossed {
  id: string
  level: Level
  skill: string
  instruction: Localized
  /** Phrase roumaine : `____` = trou, `**mot**` = mot ciblé. */
  ro: string
  fr?: string
  /** Traduction anglaise de la phrase d'aide, pour une interface en anglais. */
  en?: string
  answer: string
  distractors: string[]
  /** Choix rédigés en anglais, utilisés quand l'interface est en anglais (le français sert sinon). */
  answerEn?: string
  distractorsEn?: string[]
  /** Thème(s) de la question (voyage, travail…), pour préférer un item au contenu demandé (écran « pourquoi j'apprends »). */
  theme?: Raison[]
}

/**
 * Niveau ressenti déclaré par l'apprenant (écran « niveau ressenti » du fil Maquetter les tests de niveau, 2026-12-22).
 * 0 = « jamais pratiqué » (2027-01-02) : pas de test de niveau, départ à A1. 1 à 5 : comme avant (valeurs déjà enregistrées).
 */
export type Ressenti = 0 | 1 | 2 | 3 | 4 | 5
/** Raison d'apprendre (même écran) ; sert seulement à préférer un item du même thème, à difficulté égale. */
export type Raison = 'famille' | 'voyage' | 'travail' | 'etudes' | 'installer' | 'culture' | 'plaisir'
export const RAISONS: Raison[] = ['famille', 'voyage', 'travail', 'etudes', 'installer', 'culture', 'plaisir']

/** Langues dont le test va de A1 à B2 ; celui du roumain, écrit le premier, va de B1 à C1. */
export function startsAtA1(lang: string): boolean {
  return ['en', 'es', 'de', 'it', 'ru', 'pl', 'uk', 'sw', 'el', 'ja', 'zh', 'ko'].includes(lang)
}

/** Mapping décidé avec ce fil : 1-3 → B1, 4 → B2, 5 → C1 (roumain) ; en anglais 1 → A1, 2 → A2, 3 → B1, 4-5 → B2. Le ressenti ne fait que choisir par où commencer. */
export function startLevelFromRessenti(r: Ressenti, lang: string = 'ro'): Level {
  if (startsAtA1(lang)) return (['A1', 'A1', 'A2', 'B1', 'B2', 'B2'] as Level[])[r]
  return r <= 3 ? 'B1' : r === 4 ? 'B2' : 'C1'
}

/** « Jamais pratiqué » : on ne pose aucune question de niveau. */
export const sansTest = (r: Ressenti | undefined): boolean => r === 0

/** Point de départ enregistré quand le test est sauté : A1 palier 1, marqué `sansTest` (rien n'a été mesuré). */
export function placementDepart(now = new Date()): PlacementResult {
  return { testVersion: 'sans-test', level: 'A1', tier: 1, label: t('voyageMoteur.palierRang', { niveau: 'A1', n: 1 }), correct: 0, total: 0, strengths: [], weaknesses: [], skippedBlocks: [], sansTest: true, at: now }
}

/** Test d'une autre langue : le texte appris est sous `text` (comme les packs), le moteur le lit sous `ro`. */
export function normalizePlacementTest(raw: unknown): PlacementTest {
  const t = raw as PlacementTest
  return {
    ...t,
    blocks: t.blocks.map((b) => ({
      ...b,
      questions: b.questions.map((q) => {
        const { text, ...rest } = q as PlacementQuestion & { text?: string }
        return { ...rest, ro: text ?? q.ro }
      }),
    })),
  }
}

/**
 * Le test dans la langue de l'interface : les choix et la phrase d'aide sont ceux de la langue (`answerEs`, `distractorsEs`, `es`
 * pour l'espagnol…), à défaut ceux de l'anglais (`answerEn`, `distractorsEn`, `en`), à défaut le français. Sans phrase d'aide
 * dans la langue (ni en anglais), la phrase d'aide disparaît plutôt que de rester en français.
 */
export function inUiLang(test: PlacementTest, uiLang: string): PlacementTest {
  if (uiLang === 'fr') return test
  const isGloss = (GLOSS_UI as readonly string[]).includes(uiLang)
  const cap = uiLang.charAt(0).toUpperCase() + uiLang.slice(1)
  const rec = (q: PlacementQuestion) => q as unknown as Record<string, string | string[] | undefined>
  return {
    ...test,
    blocks: test.blocks.map((b) => ({
      ...b,
      questions: b.questions.map((q) => {
        const own = isGloss ? rec(q)[`answer${cap}`] : undefined
        return {
          ...q,
          answer: (own as string | undefined) ?? q.answerEn ?? q.answer,
          distractors: (own ? (rec(q)[`distractors${cap}`] as string[] | undefined) : undefined) ?? q.distractorsEn ?? q.distractors,
          fr: (isGloss ? (rec(q)[uiLang] as string | undefined) : undefined) ?? q.en,
        }
      }),
    })),
  }
}

/** Niveaux présents dans un test, du plus bas au plus haut. */
export function levelsOfTest(test: PlacementTest): Level[] {
  const present = new Set(test.blocks.flatMap((b) => b.questions.map((q) => q.level)))
  return LEVELS.filter((l) => present.has(l))
}

// ——— Estimation du niveau ———
// Les questions sont choisies au fil des réponses : les niveaux ne sont pas posés à parts égales, un taux de réussite par
// niveau ne veut donc plus rien dire. On estime une position continue : 0 à 1 = premier niveau du test, 1 à 2 = le suivant…
// La probabilité de réussir monte avec cette position (réglages choisis par simulation, pas calibrés sur de vraies réponses).
const HASARD = 0.2
const PENTE = 3
const PAS = 10

type Reponse = readonly [niveau: number, juste: boolean]

const chance = (theta: number, d: number) => HASARD + ((1 - HASARD) * 0.98) / (1 + Math.exp(-PENTE * (theta - d - 0.1)))

/** Vraisemblance de chaque position (grille au dixième de niveau), éventuellement pondérée par un a priori. */
function posterior(n: number, reponses: readonly Reponse[], apriori: (theta: number) => number = () => 1): { theta: number; p: number }[] {
  return Array.from({ length: n * PAS }, (_, i) => {
    const theta = (i + 0.5) / PAS
    const p = reponses.reduce((acc, [d, juste]) => acc * (juste ? chance(theta, d) : 1 - chance(theta, d)), apriori(theta))
    return { theta, p }
  })
}

const moyenne = (grille: { theta: number; p: number }[]) => grille.reduce((s, x) => s + x.theta * x.p, 0) / grille.reduce((s, x) => s + x.p, 0)

/** Niveau le plus probable, et palier (1 à 3) selon la position dans ce niveau ; pas de palier au niveau le plus haut. */
function decideLevel(levels: Level[], reponses: readonly Reponse[]): { level: Level; tier?: 1 | 2 | 3 } {
  const grille = posterior(levels.length, reponses)
  const tranches = levels.map((_, k) => grille.slice(k * PAS, (k + 1) * PAS))
  const masses = tranches.map((t) => t.reduce((s, x) => s + x.p, 0))
  const k = masses.indexOf(Math.max(...masses))
  if (k === levels.length - 1 && k > 0) return { level: levels[k] }
  const position = moyenne(tranches[k]) - k
  return { level: levels[k], tier: position < 0.25 ? 1 : position < 0.65 ? 2 : 3 }
}

const reponsesDe = (levels: Level[], questions: PlacementQuestion[], answers: Record<string, Outcome>): Reponse[] =>
  questions.filter((q) => answers[q.id] !== undefined).map((q) => [levels.indexOf(q.level), answers[q.id] === 'juste'])

export interface PlacementBlock { id: string; title: Localized; audio?: boolean; questions: PlacementQuestion[] }
export interface PlacementTest {
  id: string
  version: string
  skills: Record<string, Localized>
  blocks: PlacementBlock[]
}

/** Réponse à une question : juste, fausse ou « Je ne sais pas » (= fausse). */
export type Outcome = 'juste' | 'faux' | 'ne-sait-pas'

/** Niveau mesuré dans un bloc du test ; sous le plancher du test : le niveau juste en dessous (« A2 » pour le roumain), « A1 » au plus bas. */
export type NiveauBloc = Level
export interface NiveauDeBloc {
  id: string
  level: NiveauBloc
  /** Aucune bonne réponse dans ce bloc : rien n'est mesuré, la jauge reste vide. */
  zero?: boolean
}

export interface PlacementResult {
  testVersion: string
  level: Level
  /** Palier dans le niveau (1 à 3) ; absent pour C1. */
  tier?: 1 | 2 | 3
  label: string
  correct: number
  total: number
  strengths: string[]
  weaknesses: string[]
  skippedBlocks: string[]
  /** Niveau mesuré dans chaque bloc répondu (vocabulaire, grammaire, conjugaison, écoute). Absent sur un ancien résultat. */
  blocs?: NiveauDeBloc[]
  /** Aucune bonne réponse sur tout le test : le bilan ne prétend pas que l'apprenant comprend quoi que ce soit. */
  aucune?: boolean
  /** Test sauté (« jamais pratiqué ») : le niveau est un point de départ, pas une mesure. */
  sansTest?: boolean
  at: Date
}

/** Les choix d'une question dans un ordre mélangé (rng injectable pour les tests). */
export function shuffledChoices(q: PlacementQuestion, rng: () => number = Math.random): string[] {
  return shuffle([q.answer, ...q.distractors], rng)
}

/**
 * Calcule le niveau estimé à partir des seules questions répondues (voir `decideLevel`). Un bloc passé (pas de voix)
 * ne compte ni juste ni faux ; « Je ne sais pas » compte comme une erreur.
 */
export function scorePlacement(
  test: PlacementTest,
  answers: Record<string, Outcome>,
  now = new Date(),
): PlacementResult {
  const questions = test.blocks.flatMap((b) => b.questions)
  const answered = questions.filter((q) => answers[q.id] !== undefined)
  const ok = (q: PlacementQuestion) => answers[q.id] === 'juste'

  const levels = levelsOfTest(test)
  // Zéro bonne réponse : pas de niveau « mesuré ». Le test qui descend jusqu'à A1 part de A1 palier 1 (le bilan le dit avec `aucune`) ;
  // le test roumain (B1 à C1) garde son comportement, son niveau reste celui du plancher du test.
  const aucune = answered.length > 0 && !answered.some(ok)
  const { level, tier } = aucune && levels[0] === 'A1' ? { level: 'A1' as Level, tier: 1 as const } : decideLevel(levels, reponsesDe(levels, questions, answers))

  // Points forts et points à travailler, par compétence.
  const skills = new Map<string, { ok: number; n: number; minLevel: Level }>()
  for (const q of answered) {
    const s = skills.get(q.skill) ?? { ok: 0, n: 0, minLevel: q.level }
    s.n++
    if (ok(q)) s.ok++
    if (q.level < s.minLevel) s.minLevel = q.level
    skills.set(q.skill, s)
  }
  const entries = [...skills.entries()].map(([id, s]) => ({ id, r: s.ok / s.n, n: s.n, minLevel: s.minLevel }))
  const label = (id: string) => (test.skills[id] ? tx(test.skills[id]) : id)
  const strengths = entries
    .filter((e) => e.n >= 2 && e.r >= 0.75)
    .sort((a, b) => b.r - a.r || b.n - a.n)
    .slice(0, 3)
    .map((e) => label(e.id))
  const weaknesses = entries
    .filter((e) => e.r < 0.5)
    // Le C1 raté n'est pas un « point à travailler » prioritaire pour un niveau B1.
    .filter((e) => !(e.id === 'nuances-c1' && level === 'B1'))
    .sort((a, b) => a.r - b.r || a.minLevel.localeCompare(b.minLevel))
    .slice(0, 3)
    .map((e) => label(e.id))

  const skippedBlocks = test.blocks
    .filter((b) => b.questions.every((q) => answers[q.id] === undefined))
    .map((b) => b.id)

  return {
    testVersion: test.version,
    level,
    tier,
    label: tier ? t('voyageMoteur.palierRang', { niveau: level, n: tier }) : level,
    correct: answered.filter(ok).length,
    total: answered.length,
    strengths,
    weaknesses,
    skippedBlocks,
    blocs: niveauxParBloc(test, answers),
    ...(aucune ? { aucune } : {}),
    at: now,
  }
}

/**
 * Niveau mesuré par bloc. Deux ou trois réponses par bloc ne suffisent pas seules : on part du niveau global, que les
 * réponses du bloc corrigent. Jamais plus haut que la question la plus difficile réussie dans le bloc ; aucune réussite =
 * sous le plancher du test. Un bloc sans réponse est absent (rien n'est mesuré).
 */
export function niveauxParBloc(test: PlacementTest, answers: Record<string, Outcome>): NiveauDeBloc[] {
  const levels = levelsOfTest(test)
  const global = moyenne(posterior(levels.length, reponsesDe(levels, test.blocks.flatMap((b) => b.questions), answers)))
  const sousPlancher = LEVELS[Math.max(0, LEVELS.indexOf(levels[0]) - 1)]
  const out: NiveauDeBloc[] = []
  for (const b of test.blocks) {
    const reponses = reponsesDe(levels, b.questions, answers)
    if (!reponses.length) continue
    const reussies = reponses.filter(([, juste]) => juste).map(([d]) => d)
    if (!reussies.length) {
      out.push({ id: b.id, level: sousPlancher, zero: true })
      continue
    }
    const grille = posterior(levels.length, reponses, (theta) => Math.exp(-((theta - global) ** 2) / 2))
    const k = Math.min(Math.floor(moyenne(grille)), Math.max(...reussies))
    out.push({ id: b.id, level: levels[k] })
  }
  return out
}

/** Ce que l'apprenant disait savoir (niveau ressenti 1 à 5), en niveaux du CECR : « Tu estimais … ». */
export function ressentiCecr(r: Ressenti, lang: string = 'ro'): string {
  const bandes = startsAtA1(lang) ? ['A1', 'A1', 'A1–A2', 'A2–B1', 'B1–B2', 'B2'] : ['A1', 'A1', 'A1–A2', 'A2–B1', 'B1–B2', 'B2–C1']
  return bandes[r]
}

/** Problèmes de structure ou d'orthographe du test (vérifiés par les tests automatisés). */
export function checkPlacementTest(test: PlacementTest): string[] {
  const out: string[] = []
  const ids = new Set<string>()
  for (const b of test.blocks)
    for (const q of b.questions) {
      if (ids.has(q.id)) out.push(`ID en double : ${q.id}`)
      ids.add(q.id)
      if (!q.id.startsWith('placement.')) out.push(`ID sans préfixe placement. : ${q.id}`)
      if (!test.skills[q.skill]) out.push(`${q.id} : compétence inconnue « ${q.skill} »`)
      if (q.distractors.length !== 3) out.push(`${q.id} : il faut 3 distracteurs`)
      const all = [q.answer, ...q.distractors]
      if (new Set(all).size !== all.length) out.push(`${q.id} : choix en double`)
      if (q.answerEn || q.distractorsEn) {
        const allEn = [q.answerEn ?? '', ...(q.distractorsEn ?? [])]
        if (!q.answerEn || q.distractorsEn?.length !== 3) out.push(`${q.id} : il faut answerEn et 3 distractorsEn`)
        else if (new Set(allEn).size !== allEn.length) out.push(`${q.id} : choix anglais en double`)
      }
      for (const l of GLOSS_UI) {
        const c = l.charAt(0).toUpperCase() + l.slice(1)
        const r = q as unknown as Record<string, string | string[] | undefined>
        const ans = r[`answer${c}`] as string | undefined
        const dis = r[`distractors${c}`] as string[] | undefined
        if (!ans && !dis) continue
        if (!ans || dis?.length !== 3) out.push(`${q.id} : il faut answer${c} et 3 distractors${c}`)
        else if (new Set([ans, ...dis]).size !== 4) out.push(`${q.id} : choix en double (${l})`)
      }
      for (const s of [q.ro, q.answer, ...q.distractors, q.fr ?? ''])
        if (/[şţŞŢ]/u.test(s)) out.push(`${q.id} : cédille interdite dans « ${s} »`)
      if (!b.audio && !q.ro.includes('____') && !q.ro.includes('**') && !tx(q.instruction).includes('phrase') && !tx(q.instruction).includes('expression'))
        out.push(`${q.id} : rien n'est ciblé dans la phrase`)
      for (const th of q.theme ?? []) if (!RAISONS.includes(th)) out.push(`${q.id} : thème inconnu « ${th} »`)
    }
  return out
}

// ——— Le test : une seule salve, chaque question choisie selon les réponses précédentes ———

/** Nombre de questions du test, quelle que soit la langue. */
export const NB_QUESTIONS = 10
/** Difficulté visée sous la position estimée : la question la plus instructive est un peu en dessous. */
const MARGE = 0.2

export interface PlacementOptions {
  /** Niveau de la première question (déduit du niveau ressenti). */
  startLevel?: Level
  /** À niveau égal, préfère une question du même thème. */
  raisons?: Raison[]
  /** Faux sans voix pour l'écoute : les blocs audio sont écartés et les autres se partagent les questions. */
  audio?: boolean
}

/** Questions par bloc : 10 réparties dans l'ordre des blocs (roumain 3, 3, 2, 2 ; anglais 4, 3, 3). */
function quotas(test: PlacementTest, audio: boolean): { block: PlacementBlock; n: number }[] {
  const blocks = test.blocks.filter((b) => audio || !b.audio)
  return blocks.map((block, i) => ({ block, n: Math.min(block.questions.length, Math.floor(NB_QUESTIONS / blocks.length) + (i < NB_QUESTIONS % blocks.length ? 1 : 0)) }))
}

export function placementLength(test: PlacementTest, { audio = true }: PlacementOptions = {}): number {
  return quotas(test, audio).reduce((s, x) => s + x.n, 0)
}

/** Question suivante et son bloc, ou `null` quand le test est fini. Le même passé donne toujours la même question. */
export function nextQuestion(
  test: PlacementTest,
  answers: Record<string, Outcome>,
  { startLevel, raisons = [], audio = true }: PlacementOptions = {},
): { block: PlacementBlock; question: PlacementQuestion } | null {
  const levels = levelsOfTest(test)
  const passe = reponsesDe(levels, test.blocks.flatMap((b) => b.questions), answers)
  const vise = passe.length ? moyenne(posterior(levels.length, passe)) - MARGE : Math.max(0, levels.indexOf(startLevel ?? levels[0]))
  for (const { block, n } of quotas(test, audio)) {
    if (block.questions.filter((q) => answers[q.id] !== undefined).length >= n) continue
    const reste = block.questions.filter((q) => answers[q.id] === undefined)
    const ecart = (q: PlacementQuestion) => Math.abs(levels.indexOf(q.level) - vise)
    const niveau = [...reste].sort((a, b) => ecart(a) - ecart(b) || levels.indexOf(a.level) - levels.indexOf(b.level))[0].level
    const qs = reste.filter((q) => q.level === niveau)
    const themed = raisons.length ? qs.filter((q) => q.theme?.some((th) => raisons.includes(th))) : []
    const pool = themed.length ? themed : qs
    return { block, question: pool[Math.floor((pool.length - 1) / 2)] }
  }
  return null
}

/** Remplissage de la jauge (0 à 1) : les réponses données sur les réponses données et restantes. */
export function placementProgress(test: PlacementTest, answers: Record<string, Outcome>, { audio = true }: PlacementOptions = {}): number {
  const faites = Object.keys(answers).length
  const restantes = quotas(test, audio).reduce((s, { block, n }) => s + Math.max(0, n - block.questions.filter((q) => answers[q.id] !== undefined).length), 0)
  return faites + restantes === 0 ? 0 : faites / (faites + restantes)
}

// ——— Premier lancement ———

export const ONBOARDING_VERSION = 1

/** Objectifs du jour proposés en O3, en XP depuis la v0.11 (anciennement 20/40/60/90 cartes ; 1 carte = 10 XP). */
export const GOAL_CHOICES = [200, 400, 600, 900] as const
export const RECOMMENDED_GOAL = 400

/**
 * Le parcours s'affiche tant qu'il n'a pas été terminé ou passé (version courante).
 * `existingUsers` : « proposer » l'affiche aussi à qui a déjà de la progression ;
 * « nouveaux » le réserve aux installations sans aucune révision.
 */
export function shouldShowOnboarding(
  profile: { onboarding?: { version: number } } | undefined,
  hasProgress: boolean,
  existingUsers: 'proposer' | 'nouveaux' = 'proposer',
): boolean {
  if ((profile?.onboarding?.version ?? 0) >= ONBOARDING_VERSION) return false
  if (hasProgress && existingUsers === 'nouveaux') return false
  return true
}

/** Objectif présélectionné en O3 (en XP) : l'objectif actuel s'il a été choisi, sinon le conseillé. */
export function initialGoal(current: number | undefined, hasProgress: boolean): number {
  if (hasProgress && current && (GOAL_CHOICES as readonly number[]).includes(current)) return current
  return RECOMMENDED_GOAL
}

// ——— Niveau estimé par langue apprise ———
/** Résultat du test rangé dans le profil. */
export type StoredPlacement = { level: string; at: Date } & Partial<Omit<PlacementResult, 'level' | 'at'>>
export interface PlacementHolder { placement?: StoredPlacement; placementLangs?: Record<string, StoredPlacement> }

/** Niveau estimé pour une langue : le roumain garde le champ historique `placement`, les autres langues ont le leur. */
export function placementFor(profile: PlacementHolder | undefined, lang: string): StoredPlacement | undefined {
  return lang === 'ro' ? profile?.placement : profile?.placementLangs?.[lang]
}

/** Profil avec le résultat rangé sous sa langue (sans toucher aux autres). */
export function withPlacement<T extends PlacementHolder>(profile: T, lang: string, result: StoredPlacement): T {
  return lang === 'ro' ? { ...profile, placement: result } : { ...profile, placementLangs: { ...profile.placementLangs, [lang]: result } }
}

/**
 * Anciennes sauvegardes : un seul `placement` pour toutes les langues. La langue se lit dans les traces du résultat
 * (blocs mesurés, libellés des compétences : `langOfPlacement`) ; sans trace, un niveau A1 ou A2 ne peut venir que du test
 * anglais (le test roumain commence à B1), un autre reste au roumain. Un résultat anglais passe sous `en`, le roumain redevient absent.
 */
export function migratePlacement<T extends PlacementHolder>(profile: T): T {
  const p = profile.placement
  if (!p) return profile
  const lvl = p.level?.slice(0, 2)
  const langue = langOfPlacement({ ...p, level: p.level }) ?? (lvl === 'A1' || lvl === 'A2' ? 'en' : 'ro')
  if (langue !== 'en') return profile
  const { placement, ...rest } = profile
  return { ...rest, placementLangs: { en: placement, ...profile.placementLangs } } as unknown as T
}
