// Session du jour quittée en cours de route (demande de Léo, 2026-12-23) : son état est gardé sur le téléphone à chaque réponse
// et repris à la réouverture, le même jour et dans la même langue apprise. Effacé au bilan.
import { BOOT_TARGET_LANG, type LangCode } from '../../engine/langs'
import { dayKey } from '../../engine/xp'

/** À augmenter si la forme de l'état gardé change : un état d'une autre version est ignoré. */
const VERSION = 1
const PREFIX = 'barza.jour.'

interface Saved<T> { v: number; day: string; data: T }

/** Avancement à l'intérieur d'un temps (question en cours, erreurs…), rendu au composant à la reprise. */
export interface ExercicesProgress { i: number; right: number; missed: string[]; skipped: string[]; skippedCount: number; refused: boolean; combo: number; found: number[]; pairMiss: boolean; /** Grammaire : [justes, réponses] par leçon, pour noter son rappel. */ lessons?: Record<string, [number, number]> }
export interface TrousProgress { i: number; wrong: number[]; misses: Record<string, number>; firstTry: number; combo: number }
export interface VendangeProgress { queue: number[]; gone: number[]; back: number[]; misses: Record<string, number> }
export interface ParlerProgress { i: number; said: number }

export function saveJour<T>(data: T, now = new Date(), lang: LangCode = BOOT_TARGET_LANG) {
  try {
    const saved: Saved<T> = { v: VERSION, day: dayKey(now), data }
    localStorage.setItem(PREFIX + lang, JSON.stringify(saved))
  } catch { /* stockage indisponible : la session repartira du début */ }
}

export function readJour<T>(now = new Date(), lang: LangCode = BOOT_TARGET_LANG): T | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(PREFIX + lang) ?? 'null') as Saved<T> | null
    return s && s.v === VERSION && s.day === dayKey(now) ? s.data : undefined
  } catch {
    return undefined
  }
}

export function clearJour(lang: LangCode = BOOT_TARGET_LANG) {
  try { localStorage.removeItem(PREFIX + lang) } catch { /* stockage indisponible */ }
}
