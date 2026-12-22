// Règle du combat de boss (2026-12-22, voulue par Léo) : le boss a 10 vies, dont 3 sont des écus d'acier.
// - Une réponse JUSTE brise un écu ; « presque juste » (accent, diacritique) fait seulement vibrer l'écu.
// - Écus tombés, le boss est vulnérable : une réponse juste OU presque juste lui retire une vie.
// - Plus d'« erreurs permises » : on joue avec les cœurs qu'on a en entrant et les objets. Une erreur = -1 cœur
//   (sauf objet protecteur) ; le combat est perdu à 0 cœur. Pas de logique d'interface ici, pour la tester.
import type { Verdict } from './quiz'

export const BOSS_SHIELDS = 3
/** Vies du boss sous les écus. */
export const BOSS_LIFE = 7
/** Vies totales affichées (écus compris). */
export const BOSS_TOTAL = BOSS_SHIELDS + BOSS_LIFE

export interface BossFight {
  /** Écus encore debout (3 au départ). */
  shields: number
  /** Vies restantes sous les écus (7 au départ). */
  life: number
  /** Erreurs sans protection (pour la note et la liste « à retenir »). */
  errors: number
  asked: number
  /** Les cœurs sont tombés à 0 : combat perdu. */
  down: boolean
}

export type BossHit = 'ecu-brise' | 'ecu-vibre' | 'vie' | 'rien'

export const startFight = (): BossFight => ({ shields: BOSS_SHIELDS, life: BOSS_LIFE, errors: 0, asked: 0, down: false })

/** Vies du boss restantes, écus compris (10 → 0). */
export const bossRemaining = (f: BossFight): number => f.shields + f.life
/** Le boss n'a plus d'écu et il lui reste de la vie. */
export const isVulnerable = (f: BossFight): boolean => f.shields === 0 && f.life > 0

/**
 * Une réponse. `saved` : l'erreur a été évitée par un objet. `heartsLeft` : cœurs restants après la perte éventuelle
 * (absent si rien n'a été perdu).
 */
export function hitBoss(f: BossFight, verdict: Verdict, opts: { saved?: boolean; heartsLeft?: number } = {}): { fight: BossFight; hit: BossHit } {
  const base = { ...f, asked: f.asked + 1 }
  if (verdict === 'faux') {
    const lost = !opts.saved
    return {
      fight: { ...base, errors: base.errors + (lost ? 1 : 0), down: lost && opts.heartsLeft !== undefined && opts.heartsLeft <= 0 },
      hit: 'rien',
    }
  }
  if (f.shields > 0) {
    return verdict === 'juste'
      ? { fight: { ...base, shields: f.shields - 1 }, hit: 'ecu-brise' }
      : { fight: base, hit: 'ecu-vibre' }
  }
  return { fight: { ...base, life: Math.max(0, f.life - 1) }, hit: 'vie' }
}

export type BossEnd = 'gagne' | 'perdu' | undefined

/** Fin du combat : boss tombé (gagné), cœurs à 0 ou questions épuisées (perdu). `total` = questions disponibles. */
export function bossEnd(f: BossFight, total: number): BossEnd {
  if (f.down) return 'perdu'
  if (f.shields === 0 && f.life <= 0) return 'gagne'
  if (f.asked >= total) return 'perdu'
  return undefined
}
