// Boss de grammaire (v0.14, lot 15 VALIDÉ le 2026-12-11) : Zmeul (Soroca, les cas) et Păcală (Bălți, les pronoms).
// 15 questions tirées des exercices de leurs leçons ; le boss a 12 points de vie (un coup au but par bonne réponse) ;
// 3 erreurs au plus, et chaque erreur coûte aussi un cœur (VALIDÉ). Pas de deuxième essai pendant un boss.
import type { GrammarIndex, GramQuestion } from './grammar'
import { toQuestion } from './grammar'
import { shuffle, type Rng } from './quiz'

export const BOSS_QUESTIONS = 15
export const BOSS_LIFE = 12
export const BOSS_MAX_ERRORS = 3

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

export const GRAM_BOSSES: GramBoss[] = [
  {
    id: 'zmeu', name: 'Zmeul', stage: 'soroca', stageName: 'Soroca', title: 'Zmeul et les cas',
    lessons: ['gram.cas.genitif-datif', 'gram.cas.article-possessif', 'gram.cas.datif-personnes'],
    lessonsLabel: 'Génitif-datif · al, a, ai, ale · Datif',
    intro: { ro: 'Cui îi dai cheia cetății? Arată-mi!', fr: 'À qui donnes-tu la clé de la forteresse ? Montre-moi !' },
    win: { ro: 'Bine, bine… Ai câștigat cheia cetății.', fr: 'Bon, bon… Tu as gagné la clé de la forteresse.' },
  },
  {
    id: 'pacala', name: 'Păcală', stage: 'balti', stageName: 'Bălți', title: 'Păcală et les pronoms',
    lessons: ['gram.pronoms.cod', 'gram.pronoms.coi', 'gram.pronoms.reprise', 'gram.pronoms.combinaisons'],
    lessonsLabel: 'îl, o · îmi, îți · îl văd pe Ion · ți-l, mi-o',
    intro: { ro: 'Pe cine cauți? Pe mine? Nu mă prinzi tu!', fr: 'Qui cherches-tu ? Moi ? Tu ne m’attraperas pas !' },
    win: { ro: 'Bravo, m-ai prins! Recunosc, ai câștigat.', fr: 'Bravo, tu m’as eu ! Je le reconnais, tu as gagné.' },
  },
  {
    id: 'ursul', name: 'Ursul', stage: 'chisinau', stageName: 'Chișinău', title: 'Ursul et les genres',
    lessons: ['gram.noms.genres-pluriels'],
    lessonsLabel: 'masculin, féminin, neutre · pluriels',
    intro: { ro: 'Câte scaune, câte mese? Numără bine!', fr: 'Combien de chaises, combien de tables ? Compte bien !' },
    win: { ro: 'Hm… ai numărat bine. Treci.', fr: 'Hm… tu as bien compté. Passe.' },
  },
  {
    id: 'setila', name: 'Setilă', stage: 'cricova', stageName: 'Cricova', title: 'Setilă et les relatifs',
    lessons: ['gram.syntaxe.relatifs'],
    lessonsLabel: 'care · pe care o · cu care · căruia',
    intro: { ro: 'Omul care știe tot… ce știi tu?', fr: 'L’homme qui sait tout… et toi, que sais-tu ?' },
    win: { ro: 'Ai legat bine vorbele. Bravo!', fr: 'Tu as bien relié les mots. Bravo !' },
  },
]

export const GRAM_BOSS_BY_ID = new Map(GRAM_BOSSES.map((b) => [b.id, b]))

/** Questions du boss : les leçons à tour de rôle, exercices mélangés, 15 au plus. */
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

export interface BossFight { hits: number; errors: number; asked: number }

export type BossEnd = 'gagne' | 'perdu' | undefined

export function bossEnd(f: BossFight, total = BOSS_QUESTIONS): BossEnd {
  if (f.errors > BOSS_MAX_ERRORS) return 'perdu'
  if (f.hits >= BOSS_LIFE) return 'gagne'
  if (f.asked >= total) return 'perdu'
  return undefined
}

/** Achievement de victoire : le boss des irréguliers garde son ancien identifiant. */
export function bossAchievement(id: string): string {
  return id === 'spiridus' ? 'boss.conj.irreguliers-1' : `boss:${id}`
}
