// « Ta route » en îles (Les îles, choisi par Léo le 2026-12-25) : la ville en cours est une grande île où les étapes
// sont posées sur des socles ; les villes finies et à venir restent petites. Logique pure, testée dans
// tests/route-iles.test.ts. Les règles d'ouverture restent celles de route-chemin.ts.
import type { PathCity, PathModel, PathNode } from './route-chemin'

/** Emplacement d'une étape sur la grande île : le coffre, le boss d'étape, le boss d'Apprendre, le super boss. */
export type Slot = 'co' | 'A' | 'B' | 'S'

/** Taille de la grande île (px de page) et centre de chaque emplacement, du haut vers le bas. */
export const ISLE = { w: 390, h: 760 }
export const SLOT_POS: Record<Slot, readonly [number, number]> = { co: [92, 298], A: [284, 362], B: [106, 502], S: [262, 640] }

const SLOT_OF: Partial<Record<PathNode['kind'], Slot>> = { coffre: 'co', bossA: 'A', bossB: 'B', super: 'S' }

export interface IsleStep {
  node: PathNode
  slot: Slot
  /** Étape faite : drapeau blanc et coche. */
  done: boolean
  /** Étape fermée : socle en papier blanc (ville fermée, XP manquante, boss sans leçons ou coffre pas encore reçu). */
  closed: boolean
  /** L'étape « À toi ! » de la ville en cours. */
  cur: boolean
}

/** Les étapes à poser sur l'île d'une ville (l'arrivée, la fiche culture « bientôt » et les retrouvailles n'y figurent pas). */
/** `markCurrent` : faux pour une ville finie dépliée, où rien n'est « À toi ! ». */
export function isleSteps(city: PathCity, current?: string, markCurrent = true): IsleStep[] {
  const steps = city.nodes.flatMap((node) => {
    const slot = SLOT_OF[node.kind]
    return slot ? [{ node, slot, done: node.state === 'done', closed: !city.open || (node.state !== 'done' && node.state !== 'open'), cur: false }] : []
  })
  if (!city.open || !markCurrent) return steps
  // L'étape du modèle si on la voit ; sinon (elle est « bientôt », donc cachée) la première étape pas faite et ouverte.
  const cur = steps.find((s) => s.node.key === current) ?? steps.find((s) => !s.done && !s.closed)
  if (cur) cur.cur = true
  return steps
}

export interface Print { x: number; y: number; angle: number; side: -1 | 1; faded: boolean }

/**
 * Empreintes de Barza qui relient l'arrivée, chaque étape puis le bas de l'île. Elles sont franches jusqu'à l'étape
 * « À toi ! » (`reach` = nombre de tronçons parcourus) et pâles ensuite. On saute celles qui tomberaient sous un socle.
 */
export function footprints(stops: readonly (readonly [number, number])[], reach: number): Print[] {
  const out: Print[] = []
  let k = 0
  for (let i = 0; i + 1 < stops.length; i++) {
    const [ax, ay] = stops[i], [bx, by] = stops[i + 1]
    const bend = i % 2 ? 26 : -26
    const at = (t: number): [number, number] => {
      const u = 1 - t, mx = (ax + bx) / 2 + bend, my = (ay + by) / 2 + 14
      return [u * u * ax + 2 * u * t * mx + t * t * bx, u * u * ay + 2 * u * t * my + t * t * by]
    }
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, (by - ay) * 1.6) / 25))
    for (let j = 0; j <= n; j++) {
      const t = j / n, [x, y] = at(t)
      const underStart = i > 0 && Math.hypot(x - ax, (y - ay - 14) * 1.5) < 62
      const underEnd = i + 2 < stops.length && Math.hypot(x - bx, (y - by) * 1.3) < 58
      if (underStart || underEnd) continue
      const [x2, y2] = at(Math.min(1, t + 0.02)), [x1, y1] = at(Math.max(0, t - 0.02))
      out.push({ x, y, angle: (Math.atan2((y2 - y1) * 2, x2 - x1) * 180) / Math.PI + 90, side: k++ % 2 ? 1 : -1, faded: i >= reach })
    }
  }
  return out
}

/** Où se tient Barza : à côté de l'étape « À toi ! », du côté où il reste de la place. */
export function barzaSpot(slot: Slot): [number, number] {
  const [x, y] = SLOT_POS[slot]
  const bx = slot === 'S' ? x - 146 : slot === 'A' ? 176 : x < 195 ? x + 128 : x - 128
  return [bx, y + (slot === 'S' ? 46 : slot === 'co' ? 34 : slot === 'A' ? 62 : 28)]
}

/** Dernière ville ouverte vue par Léo : sert à jouer l'ouverture d'une ville la première fois qu'on la voit. */
export function newlyOpened(model: Pick<PathModel, 'openIndex'>, seen: number | undefined): boolean {
  return seen !== undefined && model.openIndex > seen
}
