// Voyage, rangs et récompenses (v0.12) côté base locale.
// Récompenses déjà montrées = lignes `achievements` (« etape:orhei », « palier:B1-2 ») : elles servent aussi
// de plancher, un palier obtenu ne se perd jamais. Pas d'attente de `packsReady` (requêtes suivies par liveQuery).
import { journeyProgress, metAllies, type Ally, type AllyId, type JourneyProgress, type Stage, type VoyageFile } from '../engine/journey'
import { WORLD_QUETE, WORLD_VOYAGE } from './world'
import { filmAchievement, filmAVoir, filmsOuverts, type FilmAVoir, type FilmVille } from '../engine/films-ville'
import { openStageIndex, superBossAchievement, type QueteFile } from '../engine/quete'
import { levelProgress, type CanDoState } from '../engine/progress'
import { CECR_LEVELS, currentPalierIndex, nextPalier, PALIERS, type CanDoCounts, type NextPalier, type Palier } from '../engine/rank'
import { db, type BarzaDB } from './db'
import { CANDO_GOALS } from './progress-data'
import { loadXpContext } from './xp-data'

export const VOYAGE: VoyageFile = WORLD_VOYAGE
export const STAGES: Stage[] = VOYAGE.stages
export const ALLIES = new Map<AllyId, Ally>(VOYAGE.allies.map((a) => [a.id, a]))

export type EtapeReward = { kind: 'etape'; index: number; stage: Stage }
export type Reward = EtapeReward | { kind: 'palier'; index: number; palier: Palier }

export interface JourneyContext {
  xp: number
  journey: JourneyProgress
  palierIndex: number
  palier: Palier
  next?: NextPalier
  counts: CanDoCounts
  met: AllyId[]
  /** Palier à fêter tout de suite (S5) : le plus haut pas encore célébré. */
  pending?: Reward
  /** Ville ouverte pas encore fêtée : elle l'est à la visite de « Ta route », avec son film (ou la page S5 si les images manquent). */
  pendingEtape?: EtapeReward
  /** Film à montrer à l'ouverture de « Ta route ». */
  film?: FilmAVoir
  /** Films déjà vus, à revoir quand on veut. */
  filmsVus: FilmVille[]
  accessory?: string
}

export function canDoCounts(states: Map<string, CanDoState>): CanDoCounts {
  return Object.fromEntries(CECR_LEVELS.map((l) => [l, levelProgress(CANDO_GOALS, states, l)])) as CanDoCounts
}

export async function loadJourneyContext(now = new Date(), base: BarzaDB = db): Promise<JourneyContext> {
  const [xpCtx, canDo, achievements, profile] = await Promise.all([
    loadXpContext(now, base),
    base.canDo.toArray(),
    base.achievements.toArray(),
    base.profile.get('me'),
  ])
  const xp = xpCtx.total
  const done = new Set(achievements.map((a) => a.id))
  const counts = canDoCounts(new Map(canDo.map((c) => [c.id, c])))
  const floor = Math.max(0, ...PALIERS.map((p, i) => (done.has(`palier:${p.id}`) ? i : 0)))
  const palierIndex = currentPalierIndex(xp, counts, floor)
  const journey = journeyProgress(STAGES, xp)
  // Les récompenses d'étape (coffre, allié, accessoire) s'ouvrent comme la ville : XP de l'étape ET super boss de la
  // précédente vaincu (VALIDÉ le 2026-12-13, appliqué en v0.19.3).
  const beaten = new Set(WORLD_QUETE.cities.map((c) => c.superBoss.id).filter((id) => done.has(superBossAchievement(id))))
  const open = openStageIndex(WORLD_QUETE, journey.index, beaten)
  const openStage = STAGES[open]
  const pendingEtape: EtapeReward | undefined = open > 0 && !done.has(`etape:${openStage.id}`) ? { kind: 'etape', index: open, stage: openStage } : undefined
  let pending: Reward | undefined
  if (palierIndex > 0 && !done.has(`palier:${PALIERS[palierIndex].id}`)) pending = { kind: 'palier', index: palierIndex, palier: PALIERS[palierIndex] }
  return {
    xp,
    journey,
    palierIndex,
    palier: PALIERS[palierIndex],
    next: nextPalier(palierIndex, xp, counts),
    counts,
    met: metAllies(STAGES, open),
    pending,
    pendingEtape,
    film: filmAVoir(WORLD_QUETE, open, done),
    filmsVus: filmsOuverts(WORLD_QUETE, open, done).filter((f) => done.has(filmAchievement(f))),
    accessory: profile?.accessory,
  }
}

/**
 * Marque la récompense comme vue, avec toutes celles d'avant (première ouverture de la v0.12 :
 * une seule fête, pour la plus haute étape). Étape avec accessoire : la cigogne le met si elle n'en porte pas.
 */
export async function acknowledgeReward(r: Reward, now = new Date(), base: BarzaDB = db): Promise<void> {
  await base.transaction('rw', [base.achievements, base.profile], async () => {
    const profile = await base.profile.get('me')
    if (r.kind === 'etape') {
      const reached = STAGES.slice(1, r.index + 1)
      await base.achievements.bulkPut(reached.map((s) => ({ id: `etape:${s.id}`, at: now })))
      const acc = [...reached].reverse().find((s) => s.accessory)?.accessory
      if (profile) await base.profile.update('me', { journeyStage: r.stage.id, ...(acc && !profile.accessory ? { accessory: acc } : {}) })
    } else {
      await base.achievements.bulkPut(PALIERS.slice(1, r.index + 1).map((p) => ({ id: `palier:${p.id}`, at: now })))
      if (profile) await base.profile.update('me', { rank: r.palier.id })
    }
  })
}

/** Le film a été montré : il ne passe plus tout seul. */
export async function marquerFilmVu(f: FilmVille, now = new Date(), base: BarzaDB = db): Promise<void> {
  await base.achievements.put({ id: filmAchievement(f), at: now })
}
