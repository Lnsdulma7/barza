// Photo de la progression calculée (XP, série, cartes, statistiques) pour le test d'équivalence
// de la migration de sauvegarde vers le schéma 3. Le sens d'une carte est noté « rec » (comprendre)
// ou « prod » (produire), quel que soit son ancien nom, pour comparer avant et après la migration.
import type { BarzaDB } from '../../src/db/db'
import { collectEvents, loadXpContext } from '../../src/db/xp-data'
import { groupByDay, scoreDay, totalXp } from '../../src/engine/xp'
import { cardsByState, reviewBars, retention, wordsSeen } from '../../src/engine/progress'
import { cardsReviewedToday, forecast, queueStats, todayQueue } from '../../src/engine/queue'
import { motsAppris } from '../../src/engine/arrivee'
import { itemHistory, buildRows, nextDue } from '../../src/engine/cards-list'
import { plannedByDay } from '../../src/engine/calendar'
import type { Pack } from '../../src/engine/content-types'

function sens(d: string): 'rec' | 'prod' {
  if (d === 'ro-fr' || d === 'rec') return 'rec'
  if (d === 'fr-ro' || d === 'prod') return 'prod'
  throw new Error(`Sens de carte inconnu : ${d}`)
}
const EXERCICES: Record<string, string> = { 'qcm-ro-fr': 'qcm-rec', 'qcm-fr-ro': 'qcm-prod' }
const neutralEx = (x: string) => x.split('|').map((p) => EXERCICES[p] ?? p).join('|')
const neutralId = (id: string) => {
  const i = id.lastIndexOf('#')
  return `${id.slice(0, i)}#${sens(id.slice(i + 1))}`
}

export async function progressSnapshot(base: BarzaDB, packs: Pack[], now: Date) {
  const cards = (await base.cards.toArray()).sort((a, b) => neutralId(a.id).localeCompare(neutralId(b.id)))
  const log = await base.reviewLog.orderBy('reviewedAt').toArray()
  const live = new Set(cards.map((c) => c.itemId))
  const events = await collectEvents(base)
  const perDay: Record<string, number> = {}
  for (const [day, evs] of groupByDay(events)) perDay[day] = totalXp(scoreDay(evs))
  const xp = await loadXpContext(now, base)
  const q = todayQueue(cards, now)
  return {
    cards: cards.map((c) => ({
      id: neutralId(c.id), itemId: c.itemId, sens: sens(c.direction), due: c.due.toISOString(), stability: c.stability,
      difficulty: c.difficulty, reps: c.reps, lapses: c.lapses, state: c.state, leech: c.leech,
    })),
    reviewCardIds: log.map((l) => neutralId(l.cardId)),
    xpPerDay: perDay,
    xpTotal: xp.total,
    xpToday: xp.today,
    streak: xp.streak,
    days: Object.fromEntries(xp.days),
    queue: { due: q.due.map((c) => neutralId(c.id)), fresh: q.fresh.map((c) => neutralId(c.id)) },
    stats: queueStats(cards, now),
    forecast: forecast(cards, now),
    byState: cardsByState(cards, live, now),
    wordsSeen: wordsSeen(cards, live),
    learned: [...motsAppris(log)].sort(),
    reviewedToday: cardsReviewedToday(log, now),
    bars: reviewBars(log, '30j', 20, now),
    retention: retention(log),
    planned: Object.fromEntries(plannedByDay(cards, now)),
    rows: buildRows(packs, cards, now).filter((r) => r.cards.length).map((r) => ({ id: r.item.id, status: r.status, n: r.cards.length })),
    history: [...live].sort().map((id) =>
      itemHistory(cards.filter((c) => c.itemId === id), log.filter((l) => l.cardId.startsWith(`${id}#`))).map((h) =>
        h.kind === 'review' ? { ...h, direction: sens(h.direction), at: h.at.toISOString() } : { ...h, at: h.at.toISOString() })),
    nextDue: nextDue(cards)?.toISOString(),
    errors: (await base.errors.toArray()).map((e) => ({ ...e, id: neutralEx(e.id), kind: neutralEx(e.kind), lastAt: e.lastAt.toISOString() })).sort((a, b) => a.id.localeCompare(b.id)),
    attempts: (await base.attempts.orderBy('at').toArray()).map((a) => `${a.itemId}|${neutralEx(a.exercise)}|${a.correct}`),
  }
}
