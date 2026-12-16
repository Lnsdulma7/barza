// Titres de correction variés (retour de Léo, 2026-12-10) : plusieurs félicitations et plusieurs
// formules pour les erreurs ; « Excellent » est réservé aux séries (combo) et s'affiche en violet.
import type { Verdict } from './quiz'
import type { Rng } from './quiz'

/** Combo à partir duquel une bonne réponse devient « Excellent » (même seuil que la cigogne fière). */
export const EXCELLENT_COMBO = 5

export const PRAISE = ['Juste !', 'Bravo !', 'Bien joué !', 'Exact !', 'C’est ça !', 'Très bien !', 'Parfait !', 'Bine!', 'Foarte bine!']
export const ALMOST = ['Presque juste', 'À un accent près', 'Juste, sauf les accents']
export const MISS = ['Pas tout à fait', 'Pas encore', 'Pas cette fois', 'Raté, ça viendra', 'On y reviendra', 'Presque… mais non']
export const GAVE_UP = ['Voici la réponse', 'Retiens celle-ci', 'On l’apprend maintenant']
export const EXCELLENT = 'Excellent !'

export type Tone = Verdict | 'excellent' | 'abandon'

export interface Title { text: string; tone: Tone; lang?: 'ro' }

let last = ''
function pick(list: string[], rng: Rng): string {
  const pool = list.length > 1 ? list.filter((t) => t !== last) : list
  last = pool[Math.floor(rng() * pool.length)] ?? list[0]
  return last
}

/**
 * Titre de la correction. `combo` = nombre de bonnes réponses d'affilée, réponse courante comprise.
 * `gaveUp` = « Je ne sais pas ».
 */
export function verdictTitle(verdict: Verdict, combo: number, opts: { gaveUp?: boolean; rng?: Rng } = {}): Title {
  const rng = opts.rng ?? Math.random
  if (opts.gaveUp) return { text: pick(GAVE_UP, rng), tone: 'abandon' }
  if (verdict === 'faux') return { text: pick(MISS, rng), tone: 'faux' }
  if (verdict === 'presque') return { text: pick(ALMOST, rng), tone: 'presque' }
  if (combo >= EXCELLENT_COMBO) return { text: EXCELLENT, tone: 'excellent' }
  const text = pick(PRAISE, rng)
  return { text, tone: 'juste', lang: /!$/.test(text) && !/ !$/.test(text) ? 'ro' : undefined }
}

import { numberRo } from './minijeu'
/** Paliers de combo fêtés (v0.16.3) : tous les 5 d'affilée (5, 10, 15, 20…), quel que soit l'exercice. */
export const isComboMilestone = (n: number) => n >= 5 && n % 5 === 0
/** « Cinci la rând! » : n bonnes réponses d'affilée, en roumain. */
export const comboRo = (n: number) => {
  const w = n <= 100 ? numberRo(n) : String(n)
  return `${w[0].toUpperCase()}${w.slice(1)} la rând!`
}
