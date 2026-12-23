// Test de positionnement (écrans O4 et O5) et règles du premier lancement. Logique pure, testée.
// Barème (avis, documenté dans le journal des décisions) : taux de réussite par niveau CECR,
// « Je ne sais pas » compte comme une erreur, un bloc passé (ou sans voix) ne compte pas.

import { shuffle } from './quiz'
import { tx, type Localized } from './langs'
import { t } from '../i18n'

/** Niveaux du CECR du test : le test roumain va de B1 à C1, le test anglais de A1 à B2. */
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1']

export interface PlacementQuestion {
  id: string
  level: Level
  skill: string
  instruction: Localized
  /** Phrase roumaine : `____` = trou, `**mot**` = mot ciblé. */
  ro: string
  fr?: string
  answer: string
  distractors: string[]
  /** Thème(s) de la question (voyage, travail…), pour préférer un item au contenu demandé (écran « pourquoi j'apprends »). */
  theme?: Raison[]
}

/** Niveau ressenti déclaré par l'apprenant (écran « niveau ressenti » du fil Maquetter les tests de niveau, 2026-12-22). */
export type Ressenti = 1 | 2 | 3 | 4 | 5
/** Raison d'apprendre (même écran) ; sert seulement à préférer un item du même thème, à difficulté égale. */
export type Raison = 'famille' | 'voyage' | 'travail' | 'etudes' | 'installer' | 'culture' | 'plaisir'
export const RAISONS: Raison[] = ['famille', 'voyage', 'travail', 'etudes', 'installer', 'culture', 'plaisir']

/** Mapping décidé avec ce fil : 1-3 → B1, 4 → B2, 5 → C1 (roumain) ; en anglais 1 → A1, 2 → A2, 3 → B1, 4-5 → B2. Le ressenti ne fait que choisir par où commencer. */
export function startLevelFromRessenti(r: Ressenti, lang: string = 'ro'): Level {
  if (lang === 'en') return (['A1', 'A2', 'B1', 'B2', 'B2'] as Level[])[r - 1]
  return r <= 3 ? 'B1' : r === 4 ? 'B2' : 'C1'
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

/** Niveaux présents dans un test, du plus bas au plus haut. */
export function levelsOfTest(test: PlacementTest): Level[] {
  const present = new Set(test.blocks.flatMap((b) => b.questions.map((q) => q.level)))
  return LEVELS.filter((l) => present.has(l))
}

/**
 * Niveau atteint selon le taux de réussite par niveau : on vise le plus haut niveau L dont le taux est ≥ 60 % et dont le
 * niveau juste en dessous est ≥ 70 % ; sinon le plancher du test. Palier d'un niveau qui n'est pas le dernier : 3 si le niveau
 * suivant est ≥ 40 %, 2 si le niveau atteint est ≥ 80 % (≥ 70 % au plancher), sinon 1.
 */
function decideLevel(levels: Level[], rateOf: (l: Level) => number): { level: Level; tier?: 1 | 2 | 3 } {
  const n = levels.length
  for (let k = n - 1; k >= 1; k--) {
    if (rateOf(levels[k]) >= 0.6 && rateOf(levels[k - 1]) >= 0.7) {
      if (k === n - 1) return { level: levels[k] }
      return { level: levels[k], tier: rateOf(levels[k + 1]) >= 0.4 ? 3 : rateOf(levels[k]) >= 0.8 ? 2 : 1 }
    }
  }
  return { level: levels[0], tier: n > 1 && rateOf(levels[1]) >= 0.4 ? 3 : rateOf(levels[0]) >= 0.7 ? 2 : 1 }
}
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
export interface NiveauDeBloc { id: string; level: NiveauBloc }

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
  at: Date
}

/** Les choix d'une question dans un ordre mélangé (rng injectable pour les tests). */
export function shuffledChoices(q: PlacementQuestion, rng: () => number = Math.random): string[] {
  return shuffle([q.answer, ...q.distractors], rng)
}

const rate = (ok: number, n: number) => (n === 0 ? null : ok / n)

/**
 * Calcule le niveau estimé (règle générale : voir `decideLevel`). Test roumain (B1 à C1) :
 * - C1 si ≥ 60 % de réussite en C1 et ≥ 70 % en B2 ;
 * - sinon B2 si ≥ 60 % en B2 et ≥ 70 % en B1 ;
 * - sinon B1 (plancher du test).
 * Palier B1 : 3 si ≥ 40 % en B2, 2 si ≥ 70 % en B1, sinon 1. Palier B2 : 3 si ≥ 40 % en C1, 2 si ≥ 80 % en B2, sinon 1.
 * Même règle pour l'anglais (A1 à B2). Un niveau sans question répondue (blocs passés) est traité comme non atteint.
 */
export function scorePlacement(
  test: PlacementTest,
  answers: Record<string, Outcome>,
  now = new Date(),
): PlacementResult {
  const questions = test.blocks.flatMap((b) => b.questions)
  const answered = questions.filter((q) => answers[q.id] !== undefined)
  const ok = (q: PlacementQuestion) => answers[q.id] === 'juste'

  const byLevel = (l: Level) => {
    const qs = answered.filter((q) => q.level === l)
    return rate(qs.filter(ok).length, qs.length) ?? 0
  }
  const { level, tier } = decideLevel(levelsOfTest(test), byLevel)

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
    at: now,
  }
}

/**
 * Niveau mesuré par bloc, avec les mêmes seuils que le niveau global (C1 : ≥ 60 % en C1 et ≥ 70 % en B2 ; B2 : ≥ 60 % en B2 et
 * ≥ 70 % en B1 ; B1 : ≥ 50 % en B1) ; en dessous, « A2 ». Un bloc sans réponse est absent (rien n'est mesuré).
 */
export function niveauxParBloc(test: PlacementTest, answers: Record<string, Outcome>): NiveauDeBloc[] {
  const out: NiveauDeBloc[] = []
  for (const b of test.blocks) {
    const answered = b.questions.filter((q) => answers[q.id] !== undefined)
    if (!answered.length) continue
    const byLevel = (l: Level) => {
      const qs = answered.filter((q) => q.level === l)
      return rate(qs.filter((q) => answers[q.id] === 'juste').length, qs.length) ?? 0
    }
    const levels = levelsOfTest(test)
    let level: NiveauBloc = LEVELS[Math.max(0, LEVELS.indexOf(levels[0]) - 1)]
    if (byLevel(levels[0]) >= 0.5) level = levels[0]
    for (let k = levels.length - 1; k >= 1; k--) {
      if (byLevel(levels[k]) >= 0.6 && byLevel(levels[k - 1]) >= 0.7) {
        level = levels[k]
        break
      }
    }
    out.push({ id: b.id, level })
  }
  return out
}

/** Ce que l'apprenant disait savoir (niveau ressenti 1 à 5), en niveaux du CECR : « Tu estimais … ». */
export function ressentiCecr(r: Ressenti, lang: string = 'ro'): string {
  const bandes = lang === 'en' ? ['A1', 'A1–A2', 'A2–B1', 'B1–B2', 'B2'] : ['A1', 'A1–A2', 'A2–B1', 'B1–B2', 'B2–C1']
  return bandes[r - 1]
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
      for (const s of [q.ro, q.answer, ...q.distractors, q.fr ?? ''])
        if (/[şţŞŢ]/u.test(s)) out.push(`${q.id} : cédille interdite dans « ${s} »`)
      if (!b.audio && !q.ro.includes('____') && !q.ro.includes('**') && !tx(q.instruction).includes('phrase') && !tx(q.instruction).includes('expression'))
        out.push(`${q.id} : rien n'est ciblé dans la phrase`)
      for (const th of q.theme ?? []) if (!RAISONS.includes(th)) out.push(`${q.id} : thème inconnu « ${th} »`)
    }
  return out
}

/**
 * Test unique à longueur adaptative (plus de choix « rapide »/« complet » demandé à l'utilisateur,
 * voir benchmark concurrents 2026-12-22 : aucune app étudiée ne fait poser ce choix).
 * On commence toujours par le cœur (une question par niveau et par bloc, 12 questions). On s'arrête
 * là sur un profil net ; on continue avec les questions restantes sur un profil avancé ou ambigu.
 */

/**
 * Le cœur du test, toujours posé en premier (12 questions, rien n'est sauté : voir `shouldContinuePlacement`
 * pour la suite). `startLevel` (déduit du niveau ressenti) ne fait que réordonner les blocs — niveau de
 * départ de chaque bloc — sans changer ni les questions posées ni la règle d'arrêt. À niveau égal dans un
 * bloc, `raisons` fait préférer l'item dont le thème correspond, sinon on garde celui du milieu.
 */
export function placementCore(test: PlacementTest, startLevel: Level = 'B1', raisons: Raison[] = []): PlacementTest {
  const levels = levelsOfTest(test)
  const start = levels.includes(startLevel) ? startLevel : levels[0]
  const order = [start, ...levels.filter((l) => l !== start)]
  const blocks = test.blocks.map((b) => {
    const picked: PlacementQuestion[] = []
    for (const level of order) {
      const qs = b.questions.filter((q) => q.level === level)
      if (!qs.length) continue
      const themed = raisons.length ? qs.filter((q) => q.theme?.some((th) => raisons.includes(th))) : []
      const pool = themed.length ? themed : qs
      picked.push(pool[Math.floor((pool.length - 1) / 2)])
    }
    return { ...b, questions: picked }
  })
  return { ...test, blocks }
}

/** Les questions restantes (hors cœur), posées seulement si le cœur ne suffit pas à conclure. */
export function placementContinuation(test: PlacementTest, core: PlacementTest): PlacementTest {
  const asked = new Set(core.blocks.flatMap((b) => b.questions.map((q) => q.id)))
  const blocks = test.blocks
    .map((b) => ({ ...b, questions: b.questions.filter((q) => !asked.has(q.id)) }))
    .filter((b) => b.questions.length > 0)
  return { ...test, blocks }
}

/**
 * Faut-il continuer après le cœur (12 questions), ou s'arrêter là ?
 * Avis (benchmark 2026-12-22) : on s'arrête sur un profil net — débutant (B1 palier 1), B1 solide
 * (palier 2), ou un sans-faute (rien à affiner : le cœur a déjà posé la seule question C1 de chaque
 * bloc, la continuation n'apporte que du B1/B2 en plus). On continue sur un profil avancé ou ambigu
 * avec au moins une erreur — B1 palier 3 (proche de B2), ou B2/C1 — pour affiner le niveau par
 * compétence, comme le font Duolingo, Glossika ou Immerse.
 */
export function shouldContinuePlacement(coreResult: PlacementResult, floor: Level = 'B1'): boolean {
  if (coreResult.correct === coreResult.total) return false
  return coreResult.level !== floor || coreResult.tier === 3
}

/** Part de la jauge remplie par le cœur quand une suite reste possible. */
const PART_DU_COEUR = 0.75

/**
 * Remplissage de la jauge (0 à 1). La longueur du test n'est connue qu'à la fin du cœur : celui-ci remplit les trois
 * quarts, la suite éventuelle le dernier quart. La jauge ne recule jamais.
 */
export function avancementTest(faites: number, coeur: number, total: number, suite: boolean): number {
  if (!suite) return (faites / coeur) * PART_DU_COEUR
  return PART_DU_COEUR + ((faites - coeur) / (total - coeur)) * (1 - PART_DU_COEUR)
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
