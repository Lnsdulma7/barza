// Mini duel du jour (v0.35, VALIDÉ par Léo le 2026-12-17) : après le jeu bonus (gagné ou fermé), un mini boss
// défie Léo en 5 questions « relevées » sur les mots du jour. 1 faute permise, la 2e = perdu. Aucun cœur en jeu.
// Revanche illimitée (5 nouvelles questions) ; XP pendant le duel (3 par bonne réponse, +1 par réponse en combo
// dès la 3e), pleine au 1er essai, moitié à la 1re revanche, rien ensuite ; 15 lei à la victoire, une fois par jour.
// 16 mini boss (ceux d'Apprendre) dans un ordre mélangé, sans répétition avant d'avoir fait le tour.
// Logique pure, testée dans tests/duel.test.ts.
import type { CardItem } from './packs'
import { acceptedForms, buildQuestion, findCloze, sentenceTiles, shuffle, type Question, type Rng } from './quiz'
import { dayIndex } from './minijeu'
import { msg } from '../i18n/lazy'

export const DUEL_QUESTIONS = 5
/** Fautes permises : la suivante fait perdre le duel. */
export const DUEL_FAULTS = 1
export const DUEL_LEI = 15
/** XP selon l'essai du jour : 1er essai, 1re revanche, puis plus rien (anti-farming). */
export const DUEL_TRY_MULT = [1, 0.5] as const

export interface MiniBoss { id: string; name: string }
/** Les 16 mini boss : les 8 boss historiques du voyage et les 8 boss d'Apprendre de la quête. */
export const MINI_BOSSES: MiniBoss[] = [
  { id: 'spiridus', name: 'Spiridușul' },
  { id: 'cocos', name: 'Cocoșul' },
  { id: 'zmeu', name: 'Zmeul' },
  { id: 'pacala', name: 'Păcală' },
  { id: 'tandala', name: 'Tândală' },
  { id: 'sanziana', name: 'Sânziana' },
  { id: 'dochia', name: 'Baba Dochia' },
  { id: 'baci', name: 'Baciul' },
  { id: 'ursul', name: 'Ursul' },
  { id: 'capra', name: 'Capra' },
  { id: 'lupul', name: 'Lupul' },
  { id: 'mosene', name: 'Moș Ene' },
  { id: 'praslea', name: 'Prâslea' },
  { id: 'baba', name: 'Baba' },
  { id: 'setila', name: 'Setilă' },
  { id: 'gerila', name: 'Gerilă' },
]
export const MINI_BOSS_BY_ID = new Map(MINI_BOSSES.map((b) => [b.id, b]))

/** État gardé dans le profil. `cycle` : ordre mélangé en cours ; `pos` : prochain boss à tirer. */
export interface DuelState {
  day: string
  boss: string
  /** Duels commencés aujourd'hui (le 1er compte). */
  tries: number
  won: boolean
  cycle: string[]
  pos: number
}

/**
 * Duel du jour : le même toute la journée ; un nouveau jour tire le boss suivant du cycle.
 * Cycle épuisé : nouveau mélange, qui ne recommence jamais par le boss d'hier.
 */
export function duelToday(prev: DuelState | undefined, day: string, rng: Rng): DuelState {
  if (prev && prev.day === day) return prev
  let cycle = prev?.cycle.filter((id) => MINI_BOSS_BY_ID.has(id)) ?? []
  let pos = prev?.pos ?? 0
  if (!cycle.length || pos >= cycle.length) {
    cycle = shuffle(MINI_BOSSES.map((b) => b.id), rng)
    if (prev && cycle[0] === prev.boss) cycle = [...cycle.slice(1), cycle[0]]
    pos = 0
  }
  return { day, boss: cycle[pos], tries: 0, won: false, cycle, pos: pos + 1 }
}

/** Début d'un duel : un essai de plus (sert au barème d'XP). */
export function startTry(s: DuelState): DuelState {
  return { ...s, tries: s.tries + 1 }
}

/** XP d'une bonne réponse. `streak` : bonnes réponses d'affilée (celle-ci comprise) ; `tryIndex` : 0 = 1er essai. */
export function duelXp(streak: number, tryIndex: number): number {
  const mult = DUEL_TRY_MULT[tryIndex] ?? 0
  return Math.round((3 + Math.max(0, streak - 2)) * mult)
}

export type DuelEnd = 'gagne' | 'perdu' | undefined
export function duelEnd(answered: number, faults: number, total = DUEL_QUESTIONS): DuelEnd {
  if (faults > DUEL_FAULTS) return 'perdu'
  if (answered >= total) return 'gagne'
  return undefined
}

// ————— Apparitions sur l'accueil (VALIDÉES le 2026-12-17) —————

export type DuelApparition = 'irruption' | 'face' | 'ombre'
/** Le duel apparaît un jour en Irruption, le lendemain en Face-à-face, puis Sortie de l'ombre, et on recommence. */
export function duelApparition(day: string): DuelApparition {
  return (['irruption', 'face', 'ombre'] as const)[((dayIndex(day) % 3) + 3) % 3]
}
export type BonusApparition = 'etoile' | 'cadeau'
/** Le jeu bonus apparaît un jour en Étoile filante, le lendemain en Paquet-cadeau. */
export function bonusApparition(day: string): BonusApparition {
  return dayIndex(day) % 2 === 0 ? 'etoile' : 'cadeau'
}

// ————— Questions —————

export type DuelKind = 'taper' | 'trous' | 'ordre' | 'dictee'
export interface DuelQuestion extends Question {
  duel: DuelKind
}

/** Exemple court pour la dictée : 3 à 8 mots, pas de dialogue. */
function dictation(item: CardItem): { ro: string; fr: string } | undefined {
  const ex = item.examples.find((e) => !e.ro.includes('—') && sentenceTiles(e.ro).length >= 3 && sentenceTiles(e.ro).length <= 8)
  if (ex) return ex
  return item.type === 'phrase' && sentenceTiles(item.ro).length >= 3 && !/…|\.\.\./.test(item.ro) ? { ro: item.ro, fr: item.fr } : undefined
}

function dictee(item: CardItem, key: string): DuelQuestion | undefined {
  const d = dictation(item)
  if (!d) return undefined
  return {
    key, kind: 'taper', duel: 'dictee', itemId: item.id,
    instruction: msg('divMoteur.duelDictee'), prompt: d.fr, promptLang: 'fr',
    answer: d.ro, accepted: acceptedForms(d.ro), speak: d.ro,
  }
}

/**
 * 5 questions de production, sans QCM : FR → RO à taper, phrase à trous à taper, remise en ordre avec 2 mots en
 * trop, dictée, et une expression (ou un 2e mot) à traduire. Mots du jour d'abord, puis mots déjà vus.
 * `today` : éléments travaillés aujourd'hui ; `seen` : éléments déjà vus ; `pool` : tous (distracteurs).
 */
export function buildDuel(today: CardItem[], seen: CardItem[], pool: CardItem[], rng: Rng): DuelQuestion[] {
  const ids = new Set<string>()
  const ranked = [...shuffle(today, rng), ...shuffle(seen.filter((s) => !today.some((t) => t.id === s.id)), rng)]
    .filter((it) => (ids.has(it.id) ? false : (ids.add(it.id), true)))
  const used = new Set<string>()
  const out: DuelQuestion[] = []
  const take = (ok: (it: CardItem) => boolean, make: (it: CardItem, key: string) => DuelQuestion | undefined) => {
    for (const it of ranked) {
      if (used.has(it.id) || !ok(it)) continue
      const q = make(it, `duel-${out.length}`)
      if (q) { used.add(it.id); out.push(q); return true }
    }
    return false
  }
  const q = (kind: 'taper' | 'trous' | 'ordre', extra = 0) => (it: CardItem, key: string): DuelQuestion =>
    ({ ...buildQuestion(it, kind, pool, rng, key, { extra }), duel: kind })
  // 1. FR → RO à taper (un mot du jour)
  take((it) => it.type === 'vocab', q('taper')) || take(() => true, q('taper'))
  // 2. Phrase à trous, réponse à taper
  take((it) => !!findCloze(it), (it, key) => {
    const b = buildQuestion(it, 'trous', pool, rng, key)
    return { ...b, duel: 'trous', instruction: msg('divMoteur.duelTrous') }
  })
  // 3. Mots dans l'ordre, avec 2 mots en trop
  take((it) => it.examples.some((e) => !e.ro.includes('—') && sentenceTiles(e.ro).length >= 3 && sentenceTiles(e.ro).length <= 9), q('ordre', 2))
  // 4. Dictée
  take(() => true, dictee)
  // 5. Une expression à traduire, sinon un autre mot
  take((it) => it.type === 'phrase' && !/…|\.\.\./.test(it.ro), q('taper')) || take(() => true, q('taper'))
  // Contenu trop maigre : on complète par des mots à traduire.
  while (out.length < DUEL_QUESTIONS && take(() => true, q('taper'))) { /* rien */ }
  return out.slice(0, DUEL_QUESTIONS)
}
