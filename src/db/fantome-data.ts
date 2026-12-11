// Défi fantôme (v0.15) côté base locale. Le record d'un type d'exercice est la meilleure ligne `lei:session`
// de ce type (8 questions ou plus), la même que pour le bonus « record battu ». Sa clé `session:<début>` et
// son heure de fin bornent les tentatives qu'il rejoue.
import { trajectory } from '../engine/fantome'
import { RECORD_MIN_QUESTIONS } from '../engine/lei'
import { db, type BarzaDB, type XpEntry } from './db'
import type { SessionKind } from './lei-data'

export interface Ghost { kind: SessionKind; score: number; grade?: string; at: Date; n: number; theirs: number[] }

const startOf = (e: XpEntry) => Number(e.key?.slice('session:'.length))

/** Meilleure séance d'un type, avant `before` (pour ne pas courir contre la séance en cours). */
export function bestSession(log: XpEntry[], kind: SessionKind, before = Infinity): XpEntry | undefined {
  return log
    .filter((e) => e.reason === 'lei:session' && e.kind === kind && (e.n ?? 0) >= RECORD_MIN_QUESTIONS && startOf(e) < before)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.at.getTime() - b.at.getTime())[0]
}

export async function attemptsBetween(from: number, to: number, base: BarzaDB = db) {
  return base.attempts.where('at').between(new Date(from), new Date(to), true, true).toArray()
}

/** Le fantôme d'un type d'exercice : ton record, rejoué question par question. */
export async function loadGhost(kind: SessionKind, before = Date.now(), base: BarzaDB = db): Promise<Ghost | undefined> {
  if (kind === 'revision') return undefined
  const best = bestSession(await base.xpLog.toArray(), kind, before)
  if (!best) return undefined
  const theirs = trajectory(await attemptsBetween(startOf(best), best.at.getTime(), base))
  if (!theirs.length) return undefined
  return { kind, score: best.score ?? 0, grade: best.grade, at: best.at, n: best.n ?? theirs.length, theirs }
}

/** Ta séance en cours : bonnes réponses cumulées depuis `since`. */
export async function mineSince(since: Date, now = new Date(), base: BarzaDB = db): Promise<number[]> {
  return trajectory(await attemptsBetween(since.getTime(), now.getTime(), base))
}

export interface RecordRow { kind: SessionKind; score: number; at: Date; n: number }

/** Mes records (F4) : un par type d'exercice noté. */
export async function loadRecords(base: BarzaDB = db): Promise<RecordRow[]> {
  const log = await base.xpLog.toArray()
  return (['quiz', 'grammaire', 'conjugaison'] as SessionKind[]).flatMap((k) => {
    const b = bestSession(log, k)
    return b ? [{ kind: k, score: b.score ?? 0, at: b.at, n: b.n ?? 0 }] : []
  })
}
