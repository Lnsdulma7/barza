// Boss de grammaire (v0.14, lot 15 VALIDÉ le 2026-12-11) : Zmeul (Soroca, les cas) et Păcală (Bălți, les pronoms).
// Jusqu'à 20 questions tirées des exercices de leurs leçons ; le combat s'arrête quand le boss tombe ou à 0 cœur.
// Règle des écus et des vies : voir boss-fight.ts. Pas de deuxième essai pendant un boss.
import type { GrammarIndex, GramQuestion } from './grammar'
import { toQuestion } from './grammar'
import { shuffle, type Rng } from './quiz'
import { lazyWith, msg } from '../i18n/lazy'
import { EN_GRAM_BOSSES } from './boss-en'
import { ES_GRAM_BOSSES } from './boss-es'
import { DE_GRAM_BOSSES } from './boss-de'
import { IT_GRAM_BOSSES } from './boss-it'
import { RU_GRAM_BOSSES } from './boss-ru'
import { PL_GRAM_BOSSES } from './boss-pl'
import { UK_GRAM_BOSSES } from './boss-uk'
import { EL_GRAM_BOSSES } from './boss-el'
import { ZH_GRAM_BOSSES } from './boss-zh'
import { SW_GRAM_BOSSES } from './boss-sw'
import { JA_GRAM_BOSSES } from './boss-ja'
import { KO_GRAM_BOSSES } from './boss-ko'

export { BOSS_LIFE, BOSS_SHIELDS, BOSS_TOTAL, bossEnd, bossRemaining, hitBoss, isVulnerable, startFight } from './boss-fight'
export type { BossEnd, BossFight, BossHit } from './boss-fight'

/** Plafond de questions : le combat finit avant dès que le boss tombe (une dizaine de questions en général). */
export const BOSS_QUESTIONS = 20

export interface GramBoss {
  id: string
  name: string
  stage: string
  stageName: string
  title: string
  lessons: string[]
  /** Résumé des leçons, pour l'intro (B0). */
  lessonsLabel: string
  intro: { ro: string; fr: string }
  win: { ro: string; fr: string }
}

/** Un boss de grammaire dont le titre, le résumé des leçons et les répliques sont lus dans le catalogue à chaque accès. */
const gramBoss = (base: Omit<GramBoss, 'title' | 'lessonsLabel' | 'intro' | 'win'>): GramBoss => {
  const k = `grammaireMoteur.boss.${base.id}`
  return lazyWith<typeof base, Pick<GramBoss, 'title' | 'lessonsLabel' | 'intro' | 'win'>>(base, {
    title: () => msg(`${k}.title`),
    lessonsLabel: () => msg(`${k}.lessonsLabel`),
    intro: () => ({ ro: msg(`${k}.introRo`), fr: msg(`${k}.introFr`) }),
    win: () => ({ ro: msg(`${k}.winRo`), fr: msg(`${k}.winFr`) }),
  })
}

export const GRAM_BOSSES: GramBoss[] = [
  ...EN_GRAM_BOSSES,
  ...ES_GRAM_BOSSES,
  ...DE_GRAM_BOSSES,
  ...IT_GRAM_BOSSES,
  ...RU_GRAM_BOSSES,
  ...PL_GRAM_BOSSES,
  ...UK_GRAM_BOSSES,
  ...EL_GRAM_BOSSES,
  ...ZH_GRAM_BOSSES,
  ...SW_GRAM_BOSSES,
  ...JA_GRAM_BOSSES,
  ...KO_GRAM_BOSSES,
  gramBoss({
    id: 'zmeu', name: 'Zmeul', stage: 'soroca', stageName: 'Soroca',
    lessons: ['gram.cas.genitif-datif', 'gram.cas.article-possessif', 'gram.cas.datif-personnes'],
  }),
  gramBoss({
    id: 'pacala', name: 'Păcală', stage: 'balti', stageName: 'Bălți',
    lessons: ['gram.pronoms.cod', 'gram.pronoms.coi', 'gram.pronoms.reprise', 'gram.pronoms.combinaisons'],
  }),
  gramBoss({
    id: 'ursul', name: 'Ursul', stage: 'chisinau', stageName: 'Chișinău',
    lessons: ['gram.noms.genres-pluriels'],
  }),
  gramBoss({
    id: 'setila', name: 'Setilă', stage: 'cricova', stageName: 'Cricova',
    lessons: ['gram.syntaxe.relatifs'],
  }),
]

export const GRAM_BOSS_BY_ID = new Map(GRAM_BOSSES.map((b) => [b.id, b]))

/** Questions du boss : les leçons à tour de rôle, exercices mélangés, 20 au plus. */
export function bossQuestions(boss: GramBoss, idx: GrammarIndex, rng: Rng, n = BOSS_QUESTIONS): GramQuestion[] {
  const pools = boss.lessons
    .map((id) => idx.lessonById.get(id))
    .filter((l) => !!l)
    .map((l) => shuffle(l!.exercises, rng))
  const out: GramQuestion[] = []
  for (let round = 0; out.length < n && pools.some((p) => p.length > round); round++) {
    for (const p of shuffle(pools, rng)) {
      if (out.length >= n) break
      const ex = p[round] && idx.exercises.get(p[round])
      const q = ex && toQuestion(ex, rng)
      if (q) out.push(q)
    }
  }
  return out
}

/** Achievement de victoire : le boss des irréguliers garde son ancien identifiant. */
export function bossAchievement(id: string): string {
  return id === 'spiridus' ? 'boss.conj.irreguliers-1' : `boss:${id}`
}
