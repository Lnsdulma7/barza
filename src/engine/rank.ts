// Rangs CECR à paliers (phase 4, v0.12). VALIDÉ par Léo le 2026-12-09 : un palier demande à la fois
// une part des « je peux » du niveau (M2) ET un minimum d'XP. Rien ne se perd : un palier atteint reste
// acquis même si un « je peux » est décoché ensuite (voir db/journey-data.ts).
// Seuils B1 tirés des maquettes validées (B1·2 = 1/3 des « je peux » B1 + 3 000 XP, B1·3 = 2/3 + 8 000 XP) ;
// au-delà, même logique : palier 1 d'un niveau = tous les « je peux » du niveau précédent.
import { t } from '../i18n'

export type CecrLevel = 'B1' | 'B2' | 'C1'
export const CECR_LEVELS: CecrLevel[] = ['B1', 'B2', 'C1']

export interface Palier {
  /** « B1-2 », stable (sert d'identifiant de récompense). */
  id: string
  level: CecrLevel
  step: 1 | 2 | 3
  xp: number
  /** « je peux » exigés : niveau et part (1/3, 2/3 ou tout). */
  cando?: { level: CecrLevel; share: number }
}

export const PALIERS: Palier[] = [
  { id: 'B1-1', level: 'B1', step: 1, xp: 0 },
  { id: 'B1-2', level: 'B1', step: 2, xp: 3000, cando: { level: 'B1', share: 1 / 3 } },
  { id: 'B1-3', level: 'B1', step: 3, xp: 8000, cando: { level: 'B1', share: 2 / 3 } },
  { id: 'B2-1', level: 'B2', step: 1, xp: 15000, cando: { level: 'B1', share: 1 } },
  { id: 'B2-2', level: 'B2', step: 2, xp: 22000, cando: { level: 'B2', share: 1 / 3 } },
  { id: 'B2-3', level: 'B2', step: 3, xp: 30000, cando: { level: 'B2', share: 2 / 3 } },
  { id: 'C1-1', level: 'C1', step: 1, xp: 40000, cando: { level: 'B2', share: 1 } },
  { id: 'C1-2', level: 'C1', step: 2, xp: 50000, cando: { level: 'C1', share: 1 / 3 } },
  { id: 'C1-3', level: 'C1', step: 3, xp: 62000, cando: { level: 'C1', share: 2 / 3 } },
]

export type CanDoCounts = Record<CecrLevel, { done: number; total: number }>

/** Nombre de « je peux » exigés (arrondi au-dessus : 24 × 1/3 = 8). */
export function canDoNeeded(p: Palier, counts: CanDoCounts): number {
  if (!p.cando) return 0
  return Math.ceil(counts[p.cando.level].total * p.cando.share - 1e-9)
}

export function palierMet(p: Palier, xp: number, counts: CanDoCounts): boolean {
  return xp >= p.xp && (!p.cando || counts[p.cando.level].done >= canDoNeeded(p, counts))
}

export function palierLabel(p: Palier): string {
  return t('voyageMoteur.palierRang', { niveau: p.level, n: p.step })
}

/**
 * Palier actuel : le plus haut palier atteint en suivant l'ordre (on ne saute pas de palier),
 * sans jamais descendre sous `floor` (indice du meilleur palier déjà obtenu).
 */
export function currentPalierIndex(xp: number, counts: CanDoCounts, floor = 0): number {
  let i = 0
  while (i + 1 < PALIERS.length && palierMet(PALIERS[i + 1], xp, counts)) i++
  return Math.max(i, floor)
}

export interface NextPalier {
  palier: Palier
  canDo?: { level: CecrLevel; done: number; needed: number }
  xp: { have: number; needed: number }
  /** Avancée globale, la moins avancée des deux conditions (0 à 1). */
  ratio: number
}

export function nextPalier(index: number, xp: number, counts: CanDoCounts): NextPalier | undefined {
  const p = PALIERS[index + 1]
  if (!p) return undefined
  const xpR = Math.min(1, xp / p.xp)
  if (!p.cando) return { palier: p, xp: { have: xp, needed: p.xp }, ratio: xpR }
  const needed = canDoNeeded(p, counts)
  const done = counts[p.cando.level].done
  const cR = needed ? Math.min(1, done / needed) : 1
  return { palier: p, canDo: { level: p.cando.level, done, needed }, xp: { have: xp, needed: p.xp }, ratio: Math.min(xpR, cR) }
}
