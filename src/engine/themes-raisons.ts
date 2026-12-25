// Raisons d'apprendre → thèmes de vocabulaire à servir en premier (scènes et mots nouveaux de la session du jour).
import type { RaisonChoix } from './parcours'

const THEMES: Record<RaisonChoix, readonly string[]> = {
  famille: ['famille', 'relations'],
  voyage: ['transport', 'transports', 'voyage', 'voyage2', 'politesse', 'marche'],
  travail: ['travail', 'travail2', 'medias', 'argent'],
  etudes: ['etudes', 'medias', 'opinions', 'recits'],
  installer: ['logement', 'achats', 'argent', 'sante', 'administration', 'marche', 'politesse'],
  culture: ['culture', 'recits', 'opinions', 'medias', 'environnement', 'politesse', 'repas'],
  plaisir: ['loisirs', 'nourriture', 'repas', 'recits'],
  autre: [],
}

export const themesDesRaisons = (raisons: readonly RaisonChoix[] = []): Set<string> => new Set(raisons.flatMap((r) => THEMES[r] ?? []))

/** `voc.famille.nas` → famille ; `voc.en.travail.boss` → travail. */
export function themeOf(itemId: string): string {
  const p = itemId.split('.')
  return (p[1] === 'en' ? p[2] : p[1]) ?? ''
}
