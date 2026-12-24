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

/** Les trois scènes (demande de Léo, 2026-12-24). */
export const SCENES_ENCOURAGEMENT = ['roulade', 'elastique', 'drapeau'] as const
export type SceneEncouragement = (typeof SCENES_ENCOURAGEMENT)[number]
/** Ce qui est gardé entre deux encouragements : les scènes à venir dans ce tour, et la dernière montrée. */
export interface SuiteEncouragement { reste: SceneEncouragement[]; derniere?: SceneEncouragement }

const estScene = (x: unknown): x is SceneEncouragement => SCENES_ENCOURAGEMENT.includes(x as SceneEncouragement)

/**
 * Prochaine scène : les trois passent dans un ordre tiré au hasard, puis un nouveau tour commence, sans fin.
 * Jamais deux fois la même de suite, même d'un tour à l'autre. `gardee` vient du stockage : tout ce qui est invalide est ignoré.
 */
export function tirerScene(gardee: unknown, alea: () => number): { scene: SceneEncouragement; suite: SuiteEncouragement } {
  const { reste, derniere } = (gardee ?? {}) as { reste?: unknown; derniere?: unknown }
  let tour = Array.isArray(reste) ? [...new Set(reste.filter(estScene))] : []
  if (!tour.length) {
    tour = [...SCENES_ENCOURAGEMENT]
    for (let i = tour.length - 1; i > 0; i--) {
      const j = Math.floor(alea() * (i + 1))
      ;[tour[i], tour[j]] = [tour[j], tour[i]]
    }
    // La dernière du tour précédent ne repasse pas en premier : elle échange sa place avec une des suivantes.
    if (tour[0] === derniere) {
      const j = 1 + Math.floor(alea() * (tour.length - 1))
      ;[tour[0], tour[j]] = [tour[j], tour[0]]
    }
  }
  const [scene, ...suivantes] = tour
  return { scene, suite: { reste: suivantes, derniere: scene } }
}
