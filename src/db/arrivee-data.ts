// Pages d'arrivée (v0.40) côté base locale : lit ce qu'il faut pour décider (engine/arrivee.ts) et marque les pages vues.
// Page vue = ligne `achievements` « arrivee:<clé> » (comprise dans la sauvegarde, comme `fetevue:`).
import { arrivees, cartesFaciles, detecterRevanches, motsAppris, THEME_MIN_MOTS, type ArriveeInput, type ArriveePage, type ArriveeTheme } from '../engine/arrivee'
import { itemStatus } from '../engine/cards-list'
import { semaineRecente } from '../engine/celebration'
import { conjTenseOf, dayKey, streakMinXp } from '../engine/xp'
import { themeLabel } from '../engine/quiz'
import { themeMastery } from '../engine/progress'
import { slots, type TenseId } from '../engine/conj'
import { db, type BarzaDB } from './db'
import { loadConjContext } from './conj-data'
import { loadReviewContext } from './review-data'
import { loadXpContext } from './xp-data'

export const ARRIVEE_PREFIX = 'arrivee:'

export async function loadArriveeInput(now = new Date(), base: BarzaDB = db): Promise<ArriveeInput> {
  const [ctx, xp, vues] = await Promise.all([
    loadReviewContext(now),
    loadXpContext(now, base),
    base.achievements.where('id').startsWith(ARRIVEE_PREFIX).toArray(),
  ])
  const since = new Date(now.getTime() - 45 * 86_400_000)
  const [log, att] = await Promise.all([
    base.reviewLog.toArray(),
    base.attempts.where('at').aboveOrEqual(since).toArray(),
  ])
  const today = dayKey(now)
  const days = [...xp.days].filter(([, v]) => v > 0).map(([k]) => k).filter((k) => k < today).sort()
  const learned = motsAppris(log)
  const live = ctx.liveItems
  const cardsByItem = new Map<string, typeof ctx.cards>()
  for (const c of ctx.cards) cardsByItem.set(c.itemId, [...(cardsByItem.get(c.itemId) ?? []), c])
  let maitrises = 0
  for (const id of learned) if (live.has(id) && itemStatus(cardsByItem.get(id) ?? [], now) === 'maitrisee') maitrises++
  const themeIds = new Set<string>()
  for (const it of ctx.items.values()) for (const t of it.tags) if (t.startsWith('theme:')) themeIds.add(t.slice(6))
  const themes: ArriveeTheme[] = []
  for (const id of themeIds) {
    const n = [...ctx.items.values()].filter((it) => !it.deprecated && it.tags.includes(`theme:${id}`)).length
    if (n < THEME_MIN_MOTS) continue
    themes.push({ id, label: themeLabel(id), pct: themeMastery(id, ctx.items, ctx.cards, now) })
  }
  const tent = att
    .filter((a) => a.exercise.startsWith('conj-'))
    .map((a) => ({ itemId: a.itemId, tense: conjTenseOf(a.exercise) ?? '', correct: a.correct, at: a.at }))
    .filter((a) => a.tense)
  const seen = new Set(vues.map((v) => v.id.slice(ARRIVEE_PREFIX.length)))
  const lastRev = vues.filter((v) => v.id.startsWith(`${ARRIVEE_PREFIX}revanche:`)).map((v) => v.at).sort((a, b) => b.getTime() - a.getTime())[0]
  return {
    now,
    lastActiveDay: days[days.length - 1],
    todayXp: xp.today,
    streak: xp.streak,
    doneDays: [...xp.validated],
    week: semaineRecente(now, xp.days, xp.streak.frozenDays, xp.goal, xp.validated),
    learned: learned.size,
    maitrises,
    themes,
    revanches: detecterRevanches(tent, now),
    seen,
    lastRevancheAt: lastRev,
  }
}

export async function loadArrivees(now = new Date(), base: BarzaDB = db): Promise<ArriveePage[]> {
  return arrivees(await loadArriveeInput(now, base))
}

/** Marque des pages comme vues : elles ne reviennent plus. */
export async function markArriveeVue(marks: string[], now = new Date(), base: BarzaDB = db) {
  for (const k of marks) {
    const id = `${ARRIVEE_PREFIX}${k}`
    if (!(await base.achievements.get(id))) await base.achievements.put({ id, at: now })
  }
}

/** Un mot facile du Retour doux : le mot tel qu'on l'apprend (jamais sa traduction : la révision qui suit la demande). */
export interface MotFacile { id: string; texte: string }

/** Les 5 mots faciles du Retour doux : les mieux connus parmi ceux à revoir, ceux de la session douce. */
export async function loadFaciles(now = new Date()): Promise<MotFacile[]> {
  const ctx = await loadReviewContext(now)
  return cartesFaciles(ctx.cards, now, ctx.liveItems).flatMap((c) => {
    const texte = ctx.items.get(c.itemId)?.text
    return texte ? [{ id: c.id, texte }] : []
  })
}

/** Verbe d'une Revanche : infinitif et forme « eu » au temps travaillé. */
export async function loadVerbe(verbId: string, tense: string, base: BarzaDB = db): Promise<{ inf: string; forme: string }> {
  const { byId } = await loadConjContext(base)
  const v = byId.get(verbId)
  if (!v) return { inf: verbId.split('.').pop() ?? verbId, forme: '' }
  const first = slots(v, tense as TenseId)[0]
  return { inf: v.inf, forme: first ? `${first.person === 'eu' ? 'eu ' : ''}${first.expected}`.trim() : '' }
}
