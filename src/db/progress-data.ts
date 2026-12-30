// Lectures et écritures de la progression (M0 à M3).
// Pas d'attente de `packsReady` (voir cards-data.ts) : la requête reste suivie par liveQuery.
import { readCards, readPacks } from './packs-cache'
import { glossData } from '../engine/gloss'
import goalsFile from '../../content/cecr/objectifs-cecr.json'
import { indexGrammar } from '../engine/grammar'
import { verbsOf } from '../engine/conj'
import { indexItems, packsOfLang } from '../engine/packs'
import { newlyMet, toggleState, type CanDoGoal, type CanDoState } from '../engine/progress'
import { db, DEFAULT_PROFILE, type BarzaDB } from './db'

export const CANDO_GOALS = glossData(goalsFile).goals as CanDoGoal[]

export async function loadProgressContext(base: BarzaDB = db) {
  const [packs, cards, log, attempts, canDo, profile] = await Promise.all([
    readPacks(base),
    readCards(base),
    base.reviewLog.toArray(),
    base.attempts.toArray(),
    base.canDo.toArray(),
    base.profile.get('me'),
  ])
  const items = indexItems(packsOfLang(packs.map((p) => p.data)), new Set(cards.map((c) => c.itemId)))
  return {
    items,
    grammar: indexGrammar(packsOfLang(packs.map((p) => p.data))),
    verbs: new Map(verbsOf(packsOfLang(packs.map((p) => p.data))).map((v) => [v.id, v])),
    liveItems: new Set(items.keys()),
    cards,
    log,
    attempts,
    canDo: new Map<string, CanDoState>(canDo.map((c) => [c.id, c])),
    profile: { ...DEFAULT_PROFILE, ...profile },
  }
}

export type ProgressContext = Awaited<ReturnType<typeof loadProgressContext>>

/** Coche (par l'app) les objectifs dont le critère est atteint. Renvoie les IDs cochés. */
export async function syncCanDo(goals: CanDoGoal[] = CANDO_GOALS, now = new Date(), base: BarzaDB = db): Promise<string[]> {
  return base.transaction('rw', [base.canDo, base.cards, base.packs], async () => {
    const [packs, cards, rows] = await Promise.all([readPacks(base), base.cards.toArray(), base.canDo.toArray()])
    const ids = newlyMet(goals, new Map(rows.map((r) => [r.id, r])), indexItems(packsOfLang(packs.map((p) => p.data)), new Set(cards.map((c) => c.itemId))), cards, now)
    if (ids.length) await base.canDo.bulkPut(ids.map((id) => ({ id, at: now, by: 'app' as const })))
    return ids
  })
}

/** Case cochée ou décochée par moi. */
export async function toggleCanDo(id: string, now = new Date(), base: BarzaDB = db) {
  await base.transaction('rw', base.canDo, async () => {
    await base.canDo.put(toggleState(await base.canDo.get(id), id, now))
  })
}
