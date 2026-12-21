// Lei côté base locale (v0.12.7). Les lei sont rangés dans le journal `xpLog` avec une raison `lei:…`
// (jamais comptée dans l'XP) et une clé unique : pas de nouvelle table, pas de migration de sauvegarde.
// Solde = somme des lignes `lei:` (les achats de la boutique seront des lignes négatives).
import { capGrade, gradeSession, LEI_BONUS, RECORD_MIN_QUESTIONS, sessionLei, type Answer, type Grade, type SessionGrade } from '../engine/lei'
import { dayKey, scoreDay, type XpAward, type XpCategory } from '../engine/xp'
import { db, type BarzaDB, type XpEntry } from './db'
import { collectEvents, loadXpContext } from './xp-data'
import { loadGhost, mineSince } from './fantome-data'
import { msg } from '../i18n/lazy'

export const LEI_PREFIX = 'lei:'
export type SessionKind = 'revision' | 'quiz' | 'grammaire' | 'conjugaison'
export interface LeiGain { reason: string; amount: number; label: string }
export interface SessionLei {
  grade: SessionGrade
  kind: SessionKind
  /** Lei de la note (sans les bonus). */
  lei: number
  /** Record personnel battu sur ce type d'exercice. */
  record: boolean
  /** Bonus du moment (objectif, série, étape, palier, record), déjà crédités. */
  gains: LeiGain[]
  total: number
  /** v0.15 : duel contre le fantôme (ton record d'avant cette séance), si la séance compte 8 questions ou plus. */
  ghost?: GhostDuel
}

export interface GhostDuel { best: number; bestAt: Date; mine: number[]; theirs: number[] }

const REVIEW_CATS: XpCategory[] = ['echeance', 'oublie', 'nouveau']

export function sessionKind(awards: Pick<XpAward, 'event'>[]): SessionKind {
  if (awards.some((a) => REVIEW_CATS.includes(a.event.category))) return 'revision'
  const c = awards[0]?.event.category
  return c === 'grammaire' || c === 'conjugaison' ? c : 'quiz'
}

/** Premier essai seulement : une question reposée après correction (deuxième essai) ne compte pas dans la note. */
export function firstTries(mine: XpAward[]): XpAward[] {
  const seen = new Set<string>()
  return mine.filter((a) => {
    if (seen.has(a.event.key)) return false
    seen.add(a.event.key)
    return true
  })
}

/** Réponses notées de la session (premiers essais), avec les éléments déjà ratés avant la session. */
export function sessionAnswers(firsts: XpAward[], missedBefore: Set<string>): Answer[] {
  const seenItem = new Set<string>()
  return firsts.map((a) => {
    const item = a.event.item ?? a.event.key
    // Rattrapage : un élément ne compte qu'une fois (les 6 cases d'un même verbe, par exemple).
    const firstTry = !seenItem.has(item)
    seenItem.add(item)
    return { outcome: a.event.outcome, ms: a.event.ms, exercise: a.event.exercise, missedBefore: missedBefore.has(item), firstTry }
  })
}

const isLei = (e: XpEntry) => e.reason.startsWith(LEI_PREFIX)

export async function leiBalance(base: BarzaDB = db): Promise<number> {
  return (await base.xpLog.toArray()).filter(isLei).reduce((n, e) => n + e.amount, 0)
}

/** Ajoute les lignes dont la clé n'existe pas encore (idempotent). Renvoie celles ajoutées. */
async function addOnce(rows: XpEntry[], base: BarzaDB): Promise<XpEntry[]> {
  return base.transaction('rw', base.xpLog, async () => {
    const keys = new Set((await base.xpLog.toArray()).filter(isLei).map((e) => e.key))
    const fresh = rows.filter((r) => r.amount !== 0 && !keys.has(r.key))
    if (fresh.length) await base.xpLog.bulkAdd(fresh)
    return fresh
  })
}

/** Raisons d'un gain de lei connues du catalogue (`divMoteur.lei.<clé>`) ; une raison inconnue s'affiche telle quelle. */
const LEI_KEYS: Record<string, string> = {
  'lei:objectif': 'objectif', 'lei:serie': 'serie', 'lei:etape': 'etape', 'lei:palier': 'palier', 'lei:record': 'record', 'lei:boss': 'boss',
  'lei:duel': 'duel', 'lei:coffre': 'coffre', 'lei:succes': 'succes', 'lei:histoire': 'histoire', 'lei:remboursement': 'remboursement',
}
const leiLabel = (reason: string): string => (LEI_KEYS[reason] ? msg(`divMoteur.lei.${LEI_KEYS[reason]}`) : reason)
const toGain = (e: XpEntry): LeiGain => ({ reason: e.reason, amount: e.amount, label: leiLabel(e.reason) })

/** Objets retirés de la boutique (décors d'accueil, 2026-12-16) : chaque achat déjà fait est remboursé une seule fois. */
const RETIRED_PREFIXES = ['decor:']

/** Rembourse les objets retirés (ligne `lei:remboursement` positive, clé unique par objet). Renvoie le total remboursé. */
export async function refundRetired(base: BarzaDB = db): Promise<number> {
  const log = (await base.xpLog.toArray()).filter(isLei)
  const keys = new Set(log.map((e) => e.key))
  const rows: XpEntry[] = log
    .filter((e) => e.reason === 'lei:achat' && e.itemId && RETIRED_PREFIXES.some((p) => e.itemId!.startsWith(p)) && !keys.has(`remboursement:${e.itemId}`))
    .map((e) => ({ at: new Date(), amount: -e.amount, reason: 'lei:remboursement', itemId: e.itemId, key: `remboursement:${e.itemId}` }))
  if (!rows.length) return 0
  const added = await addOnce(rows, base)
  return added.reduce((n, r) => n + r.amount, 0)
}

/** Bonus hors exercices : objectif du jour, série (tous les 7 jours), étapes et paliers déjà fêtés. */
export async function syncLeiBonuses(now = new Date(), base: BarzaDB = db): Promise<LeiGain[]> {
  const [ctx, achievements] = await Promise.all([loadXpContext(now, base), base.achievements.toArray()])
  const day = dayKey(now)
  const rows: XpEntry[] = []
  if (ctx.today >= ctx.goal) rows.push({ at: now, amount: LEI_BONUS.objectif, reason: 'lei:objectif', key: `objectif:${day}`, day })
  if (ctx.streak.todayValidated && ctx.streak.streak > 0 && ctx.streak.streak % 7 === 0)
    rows.push({ at: now, amount: LEI_BONUS.serie7, reason: 'lei:serie', key: `serie:${day}`, day })
  for (const a of achievements) {
    if (a.id.startsWith('etape:')) rows.push({ at: now, amount: LEI_BONUS.etape, reason: 'lei:etape', key: a.id })
    if (a.id.startsWith('palier:')) rows.push({ at: now, amount: LEI_BONUS.palier, reason: 'lei:palier', key: a.id })
  }
  return (await addOnce(rows, base)).map(toGain)
}

/**
 * Fin d'exercice : note D → S+ des réponses données depuis `since`, lei crédités une seule fois
 * (clé de session), record personnel et bonus du moment. `undefined` si aucune réponse.
 */
export async function settleSession(since: Date, now = new Date(), base: BarzaDB = db, cap?: Grade): Promise<SessionLei | undefined> {
  const events = await collectEvents(base)
  const s = since.getTime()
  const day = dayKey(since)
  const awards = scoreDay(events.filter((e) => dayKey(e.at) === day))
  const mine = firstTries(awards.filter((a) => a.event.at.getTime() >= s && a.event.at.getTime() <= now.getTime()))
  if (!mine.length) return undefined
  const missedBefore = new Set(events.filter((e) => e.at.getTime() < s && e.outcome === 'faux').map((e) => e.item ?? e.key))
  const raw = gradeSession(sessionAnswers(mine, missedBefore))!
  // Objets (v0.14) : la lanterne plafonne la note à A, le fer à cheval à S.
  const grade = { ...raw, grade: capGrade(raw.grade, cap) }
  const kind = sessionKind(mine)
  const lei = sessionLei(grade.grade, mine)
  const key = `session:${s}`
  const log = (await base.xpLog.toArray()).filter(isLei)
  const done = log.find((e) => e.key === key)
  const ghost = await ghostDuel(kind, grade.n, since, now, base)
  if (done) {
    // Écran rouvert : on remontre ce qui a été crédité, sans rien ajouter.
    const rec = log.find((e) => e.key === `record:${s}`)
    return { grade, kind, lei: done.amount, record: !!rec, gains: rec ? [toGain(rec)] : [], total: done.amount + (rec?.amount ?? 0), ghost }
  }
  const best = Math.max(-1, ...log.filter((e) => e.reason === 'lei:session' && e.kind === kind && (e.n ?? 0) >= RECORD_MIN_QUESTIONS).map((e) => e.score ?? -1))
  const record = grade.n >= RECORD_MIN_QUESTIONS && best >= 0 && grade.score > best
  const rows: XpEntry[] = [{ at: now, amount: lei, reason: 'lei:session', key, grade: grade.grade, score: grade.score, kind, n: grade.n, faults: grade.faults, day: dayKey(since) }]
  if (record) rows.push({ at: now, amount: LEI_BONUS.record, reason: 'lei:record', key: `record:${s}` })
  await base.transaction('rw', base.xpLog, async () => {
    const keys = new Set((await base.xpLog.toArray()).filter(isLei).map((e) => e.key))
    const fresh = rows.filter((r) => !keys.has(r.key))
    if (fresh.length) await base.xpLog.bulkAdd(fresh)
  })
  const bonuses = await syncLeiBonuses(now, base)
  const gains = [...(record ? [toGain(rows[1])] : []), ...bonuses]
  return { grade, kind, lei, record, gains, total: lei + gains.reduce((n, g) => n + g.amount, 0), ghost }
}

async function ghostDuel(kind: SessionKind, n: number, since: Date, now: Date, base: BarzaDB): Promise<GhostDuel | undefined> {
  if (kind === 'revision' || n < RECORD_MIN_QUESTIONS) return undefined
  const g = await loadGhost(kind, since.getTime(), base)
  if (!g) return undefined
  return { best: g.score, bestAt: g.at, mine: await mineSince(since, now, base), theirs: g.theirs }
}
