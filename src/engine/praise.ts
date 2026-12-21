// Titres de correction variés (retour de Léo, 2026-12-10) : plusieurs félicitations et plusieurs
// formules pour les erreurs ; « Excellent » est réservé aux séries (combo) et s'affiche en violet.
import type { Verdict } from './quiz'
import type { Rng } from './quiz'

/** Combo à partir duquel une bonne réponse devient « Excellent » (même seuil que la cigogne fière). */
export const EXCELLENT_COMBO = 5

import { t, type MessageKey } from '../i18n'

const PRAISE_KEYS: MessageKey[] = ['praise.juste1', 'praise.juste2', 'praise.juste3', 'praise.juste4', 'praise.juste5', 'praise.juste6', 'praise.juste7', 'praise.bine', 'praise.foarteBine']
/** Formules roumaines (contenu) parmi les félicitations : balisées lang=ro. */
const PRAISE_RO: MessageKey[] = ['praise.bine', 'praise.foarteBine']
const ALMOST_KEYS: MessageKey[] = ['praise.presque1', 'praise.presque2', 'praise.presque3']
const MISS_KEYS: MessageKey[] = ['praise.rate1', 'praise.rate2', 'praise.rate3', 'praise.rate4', 'praise.rate5', 'praise.rate6']
const GAVE_UP_KEYS: MessageKey[] = ['praise.abandon1', 'praise.abandon2', 'praise.abandon3']

/** Listes de titres dans la langue d'interface (lues à l'appel : la langue peut changer). */
export const praiseTexts = () => PRAISE_KEYS.map((k) => t(k))
export const almostTexts = () => ALMOST_KEYS.map((k) => t(k))
export const missTexts = () => MISS_KEYS.map((k) => t(k))
export const gaveUpTexts = () => GAVE_UP_KEYS.map((k) => t(k))
export const excellentText = () => t('praise.excellent')

export type Tone = Verdict | 'excellent' | 'abandon'

export interface Title { text: string; tone: Tone; lang?: 'ro' }

let last: MessageKey | '' = ''
function pick(list: MessageKey[], rng: Rng): MessageKey {
  const pool = list.length > 1 ? list.filter((k) => k !== last) : list
  last = pool[Math.floor(rng() * pool.length)] ?? list[0]
  return last
}

/**
 * Titre de la correction. `combo` = nombre de bonnes réponses d'affilée, réponse courante comprise.
 * `gaveUp` = « Je ne sais pas ».
 */
export function verdictTitle(verdict: Verdict, combo: number, opts: { gaveUp?: boolean; rng?: Rng } = {}): Title {
  const rng = opts.rng ?? Math.random
  if (opts.gaveUp) return { text: t(pick(GAVE_UP_KEYS, rng)), tone: 'abandon' }
  if (verdict === 'faux') return { text: t(pick(MISS_KEYS, rng)), tone: 'faux' }
  if (verdict === 'presque') return { text: t(pick(ALMOST_KEYS, rng)), tone: 'presque' }
  if (combo >= EXCELLENT_COMBO) return { text: excellentText(), tone: 'excellent' }
  const key = pick(PRAISE_KEYS, rng)
  return { text: t(key), tone: 'juste', lang: PRAISE_RO.includes(key) ? 'ro' : undefined }
}

import { numberRo } from './minijeu'
/** Paliers de combo fêtés (v0.16.3) : tous les 5 d'affilée (5, 10, 15, 20…), quel que soit l'exercice. */
export const isComboMilestone = (n: number) => n >= 5 && n % 5 === 0
/** « Cinci la rând! » : n bonnes réponses d'affilée, en roumain. */
export const comboRo = (n: number) => {
  const w = n <= 100 ? numberRo(n) : String(n)
  return `${w[0].toUpperCase()}${w.slice(1)} la rând!`
}
