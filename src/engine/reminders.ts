// Rappels discrets (v0.10) : logique pure, testée, partagée par le service worker et l'écran Profil.
// Décisions (journal du 2026-12-09) : désactivés par défaut ; Chrome choisit le moment
// (Periodic Background Sync, aucun serveur) ; au plus un rappel par jour ; seulement s'il y a
// des cartes à revoir et que Barza n'a pas été ouverte ce jour-là ; aucun rappel de 22 h à 8 h ;
// ton « A » : titre = nombre de cartes, texte doux, jamais culpabilisant.
import { isActive } from './queue'
import { isNew, type StoredCard } from './srs'
import { msg } from '../i18n/lazy'

export const REMINDER_TAG = 'barza-rappel'
/** Intervalle minimal demandé à Chrome (Chrome impose de toute façon au moins 12 h). */
export const REMINDER_MIN_INTERVAL_MS = 12 * 60 * 60 * 1000
/** Plage calme : aucun rappel à partir de 22 h et avant 8 h (heure du téléphone). */
export const QUIET_FROM_HOUR = 22
export const QUIET_UNTIL_HOUR = 8

export interface ReminderState {
  enabled: boolean
  /** Jour local (AAAA-MM-JJ) du dernier rappel affiché. */
  lastShownDay?: string
  /** Jour local de la dernière ouverture de Barza. */
  lastOpenedDay?: string
}

export interface ReminderContent { title: string; body: string }

export type ReminderDecision =
  | { show: true; content: ReminderContent }
  | { show: false; reason: 'désactivé' | 'nuit' | 'déjà-rappelé' | 'déjà-ouvert' | 'rien-à-revoir' }

/** Jour local au format AAAA-MM-JJ. */
export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function isQuietHour(now: Date): boolean {
  const h = now.getHours()
  return h >= QUIET_FROM_HOUR || h < QUIET_UNTIL_HOUR
}

/** Cartes « À revoir » : mêmes règles que la file de Réviser (actives, déjà vues, échues). */
export function countDue(cards: StoredCard[], now: Date, liveItems?: Set<string>): number {
  const t = now.getTime()
  return cards.filter((c) => isActive(c, liveItems) && !isNew(c) && c.due.getTime() <= t).length
}

export function reminderContent(due: number): ReminderContent {
  return {
    title: msg('rappelsMoteur.carteARevoir', { n: due }),
    body: msg('rappelsMoteur.corps'),
  }
}

export function decideReminder(state: ReminderState, due: number, now: Date): ReminderDecision {
  if (!state.enabled) return { show: false, reason: 'désactivé' }
  if (isQuietHour(now)) return { show: false, reason: 'nuit' }
  const today = localDay(now)
  if (state.lastShownDay === today) return { show: false, reason: 'déjà-rappelé' }
  if (state.lastOpenedDay === today) return { show: false, reason: 'déjà-ouvert' }
  if (due <= 0) return { show: false, reason: 'rien-à-revoir' }
  return { show: true, content: reminderContent(due) }
}
