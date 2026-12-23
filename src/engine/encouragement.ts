// Encouragement plein écran (v0.27, demande de Léo du 2026-12-16) : vers les trois quarts d'une session,
// Barza surgit pour l'encourager à aller au bout. Règles pures, testables ; l'écran est ui/EncouragementPage.svelte.
//
// Garde-fous : une seule fois par session, jamais au milieu d'une question (on le propose après une réponse),
// sauté si la session est très courte, aucun gain (ni XP ni lei : on ne récompense pas le temps passé),
// et un message qui ne parle ni d'erreurs ni de temps.
import { msg } from '../i18n/lazy'

/** Sous ce nombre de questions, la session est trop courte pour qu'on l'interrompe. */
export const ENCOURAGEMENT_MIN = 6

/** Numéro de la réponse après laquelle Barza surgit : les trois quarts, arrondis (4,5 → 5, 7,5 → 8). */
export function encouragementAt(total: number): number {
  return Math.round(total * 0.75)
}

/**
 * Faut-il faire surgir Barza maintenant ? `answered` = réponses déjà validées, `total` = questions prévues.
 * Oui une seule fois (`shown`), quand la réponse n° « trois quarts » vient d'être validée et qu'il en reste au moins une.
 */
export function shouldEncourage(answered: number, total: number, shown: boolean): boolean {
  if (shown || total < ENCOURAGEMENT_MIN) return false
  return answered >= encouragementAt(total) && answered < total
}

/** Petite étiquette au-dessus de Barza : ce qu'il reste à faire, sans pression. */
export function encouragementTag(reste?: number): string {
  if (reste === undefined) return msg('rappelsMoteur.tagFin')
  return msg('rappelsMoteur.tagReste', { n: reste })
}
