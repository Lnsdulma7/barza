// Session du jour, efficacité d'apprentissage (demande de Léo, 2026-12-29). Logique pure, testée dans tests/jour-efficacite.test.ts.
// - mots fragiles d'abord (voir ./fragile) (jeu du début) ;
// - deviner 2 mots avant la scène (effet de pré-test : essayer avant de voir aide, même si on se trompe) ;
// - exercices mélangés : une partie sur des mots déjà appris et fragiles (intercalage), le reste sur les mots du jour ;
// - nombre de mots nouveaux adapté aux dernières sessions.
import type { CardItem } from './packs'
import { shuffle, type Rng } from './quiz'
import { isActive } from './queue'
import { isNew, type StoredCard } from './srs'
import { acceptedForms } from './quiz'
import { others, qcm, shortFr, type JourEx } from './jour'
import { fragileFirst } from './fragile'

/** Exercices sur des mots déjà appris, mêlés à ceux des mots du jour (au plus). */
export const REVISIT_EXERCISES = 4
/** Une scène présente 5 mots au plus : le nombre de mots nouveaux ne dépasse jamais ce plafond. */
export const FRESH_CAP = 5

/** Anciens mots à mêler : au plus REVISIT_EXERCISES, et au plus le tiers du budget d'exercices (les petites séances restent courtes). */
export const revisitCount = (exercises: number) => Math.min(REVISIT_EXERCISES, Math.floor(exercises / 3))
/** Mots à deviner avant la scène. */
export const GUESS_WORDS = 2

/** Mots déjà appris à retravailler dans les exercices : cartes apprises (pas dues, pas déjà jouées au jeu), les plus fragiles d'abord. */
export function pickRevisit(cards: StoredCard[], now: Date, exclude: ReadonlySet<string>, liveItems?: Set<string>, count = REVISIT_EXERCISES): string[] {
  const pool = cards.filter((c) => c.direction === 'rec' && !isNew(c) && !c.suspended && isActive(c, liveItems) && !exclude.has(c.itemId))
  const ids: string[] = []
  for (const c of fragileFirst(pool, now)) {
    if (!ids.includes(c.itemId)) ids.push(c.itemId)
    if (ids.length === count) break
  }
  return ids
}

/** Exercices sur d'anciens mots : on tape le mot (sens donné) ou on le choisit, en alternance. Pas d'écoute (le mode silencieux reste intact). */
export function buildRevisitExercises(old: CardItem[], pool: CardItem[], rng: Rng): JourEx[] {
  return old.map((it, i): JourEx => i % 2 === 0
    ? { kind: 'taper', key: `taper~old${i}`, itemId: it.id, prompt: shortFr(it.fr), accepted: [it.text, ...(it.alt ?? []).map((a) => a.text)].flatMap(acceptedForms), answer: it.text }
    : { kind: 'qcm-prod', key: `qcm-prod~old${i}`, itemId: it.id, prompt: shortFr(it.fr), ...qcm(it.text, others(it, old, pool, 'ro', rng), rng) })
}

/** Intercale les anciens mots parmi les mots du jour, à intervalles réguliers (jamais deux d'affilée si possible). */
export function interleave(today: JourEx[], old: JourEx[]): JourEx[] {
  if (!old.length) return today
  const out = [...today]
  const step = Math.max(1, Math.floor(out.length / (old.length + 1)))
  old.forEach((ex, i) => out.splice(Math.min(out.length, (i + 1) * step + i), 0, ex))
  return out
}

/** Mots à deviner avant la scène : GUESS_WORDS au hasard parmi les mots du jour. */
export function pickGuess(fresh: string[], rng: Rng, n = GUESS_WORDS): string[] {
  return shuffle(fresh, rng).slice(0, n)
}

/** Dernières sessions gardées pour adapter la difficulté (part de réponses justes du premier coup). */
export const RECENT_KEEP = 3

/**
 * Nombre de mots nouveaux d'après les dernières sessions : très réussies (≥ 90 %) = un de plus, ≥ 95 % = deux de plus ;
 * difficiles (< 60 %) = un de moins, < 45 % = deux de moins. Au plus ±2 autour du budget, jamais sous 3 ni au-dessus de 5 (mots d'une scène). Il faut 3 sessions pour adapter.
 */
export function adaptFresh(base: number, recent: readonly number[] | undefined): number {
  if (!recent || recent.length < RECENT_KEEP) return base
  const avg = recent.slice(-RECENT_KEEP).reduce((s, x) => s + x, 0) / RECENT_KEEP
  const delta = avg >= 0.95 ? 2 : avg >= 0.9 ? 1 : avg < 0.45 ? -2 : avg < 0.6 ? -1 : 0
  return Math.min(Math.max(base, FRESH_CAP), Math.max(Math.min(3, base), base + delta))
}

/** Ajoute le résultat d'une session à l'historique récent (les RECENT_KEEP dernières). */
export function pushRecent(recent: readonly number[] | undefined, good: number): number[] {
  return [...(recent ?? []), Math.min(1, Math.max(0, good))].slice(-RECENT_KEEP)
}
