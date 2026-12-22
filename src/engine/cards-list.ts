// Mes cartes (R3/R4) : état des cartes, liste filtrable, historique. Logique pure, testée dans tests/cards-list.test.ts.
// Une ligne = un mot ou une expression ; ses cartes (RO→FR, et FR→RO si débloquée) sont regroupées.
import type { CefrLevel, Pack } from './content-types'
import { tx } from './langs'
import { t, type MessageKey } from '../i18n'
import { isCardItem, type CardItem } from './packs'
import { stripDiacritics } from './quiz'
import { isDue, isNew, Rating, State, type Grade, type ReviewLogEntry, type StoredCard } from './srs'

/** Intervalle (stabilité FSRS, en jours) à partir duquel une carte est « Maîtrisée ». */
export const MASTERED_DAYS = 21

export type CardStatus = 'point-faible' | 'a-revoir' | 'en-cours' | 'nouvelle' | 'maitrisee' | 'suspendue'

const STATUS_KEYS: Record<CardStatus, MessageKey> = {
  'a-revoir': 'cartesMoteur.aRevoir',
  'en-cours': 'cartesMoteur.enCours',
  maitrisee: 'cartesMoteur.maitrisee',
  'point-faible': 'cartesMoteur.pointFaible',
  nouvelle: 'cartesMoteur.nouvelle',
  suspendue: 'cartesMoteur.suspendue',
}
/** Libellé d'un état de carte dans la langue d'interface. */
export const statusLabel = (s: CardStatus): string => t(STATUS_KEYS[s])

/** Ordre du filtre « État ». */
export const STATUS_ORDER: CardStatus[] = ['a-revoir', 'point-faible', 'en-cours', 'nouvelle', 'maitrisee', 'suspendue']

export function cardStatus(card: StoredCard, now: Date): CardStatus {
  if (card.suspended) return 'suspendue'
  if (card.leech) return 'point-faible'
  if (isNew(card)) return 'nouvelle'
  if (isDue(card, now)) return 'a-revoir'
  if (card.stability >= MASTERED_DAYS) return 'maitrisee'
  return 'en-cours'
}

/**
 * État d'un mot à partir de ses cartes : suspendu si toutes le sont ; sinon le signal le plus utile
 * (point faible, puis à revoir) ; nouveau ou maîtrisé seulement si toutes ses cartes actives le sont.
 */
export function itemStatus(cards: StoredCard[], now: Date): CardStatus {
  const active = cards.filter((c) => !c.suspended)
  if (!active.length) return 'suspendue'
  const s = active.map((c) => cardStatus(c, now))
  if (s.includes('point-faible')) return 'point-faible'
  if (s.includes('a-revoir')) return 'a-revoir'
  if (s.every((x) => x === 'nouvelle')) return 'nouvelle'
  if (s.every((x) => x === 'maitrisee')) return 'maitrisee'
  return 'en-cours'
}

export interface CardRow {
  item: CardItem
  /** Cartes du mot, RO→FR d'abord. */
  cards: StoredCard[]
  status: CardStatus
  packId: string
  packTitle: string
  /** Texte de recherche : roumain, français et formes, sans diacritiques. */
  haystack: string
}

/** Lignes de la liste, dans l'ordre des packs. Les mots sans carte (retirés…) sont ignorés. */
export function buildRows(packs: Pack[], cards: StoredCard[], now: Date): CardRow[] {
  const byItem = new Map<string, StoredCard[]>()
  for (const c of cards) {
    const list = byItem.get(c.itemId)
    if (list) list.push(c)
    else byItem.set(c.itemId, [c])
  }
  const rows: CardRow[] = []
  const seen = new Set<string>()
  for (const p of packs) {
    for (const item of p.items) {
      if (!isCardItem(item) || seen.has(item.id)) continue
      const own = byItem.get(item.id)
      if (!own?.length) continue
      seen.add(item.id)
      own.sort((a, b) => (a.direction === b.direction ? 0 : a.direction === 'rec' ? -1 : 1))
      const forms = item.type === 'vocab' ? [...Object.values(item.forms ?? {}), ...(item.alt ?? []).map((a) => a.text)] : []
      rows.push({
        item,
        cards: own,
        status: itemStatus(own, now),
        packId: p.pack.id,
        packTitle: tx(p.pack.title),
        haystack: stripDiacritics([item.text, item.fr, ...forms].join(' | ')),
      })
    }
  }
  return rows
}

export interface CardFilters {
  query: string
  level: CefrLevel | ''
  theme: string
  pack: string
  /** « vus » : mots déjà vus en révision (au moins une carte non nouvelle), comme « mots vus » du Profil. */
  status: CardStatus | 'vus' | ''
}

/** Libellé du filtre « Déjà vus » (lot 13, ouvert depuis « mots vus » du Profil). */
export const seenLabel = (): string => t('cartesMoteur.vus')

/** Mot déjà vu en révision : au moins une carte non nouvelle (même règle que wordsSeen). */
export function isSeen(r: Pick<CardRow, 'cards'>): boolean {
  return r.cards.some((c) => !isNew(c))
}

/** Dernière révision d'un mot (toutes cartes confondues), 0 si jamais. */
export function lastSeen(r: Pick<CardRow, 'cards'>): number {
  return Math.max(0, ...r.cards.map((c) => c.lastReview?.getTime() ?? 0))
}

export const EMPTY_FILTERS: CardFilters = { query: '', level: '', theme: '', pack: '', status: '' }

/** Recherche sans tenir compte des diacritiques ni de la casse (« patlagele » trouve « pătlăgele »). */
export function filterRows(rows: CardRow[], f: CardFilters): CardRow[] {
  const q = stripDiacritics(f.query)
  const out = rows.filter(
    (r) =>
      (!q || r.haystack.includes(q)) &&
      (!f.level || r.item.level === f.level) &&
      (!f.theme || r.item.tags.includes(`theme:${f.theme}`)) &&
      (!f.pack || r.packId === f.pack) &&
      (!f.status || (f.status === 'vus' ? isSeen(r) : r.status === f.status)),
  )
  // Mots déjà vus : les plus récemment révisés d'abord (maquette K4).
  return f.status === 'vus' ? out.sort((a, b) => lastSeen(b) - lastSeen(a)) : out
}

const GRADE_KEYS = {
  [Rating.Again]: 'cartesMoteur.aRevoir',
  [Rating.Hard]: 'cartesMoteur.difficile',
  [Rating.Good]: 'cartesMoteur.bien',
  [Rating.Easy]: 'cartesMoteur.facile',
} as Record<Grade, MessageKey>
export const gradeLabel = (g: Grade): string => t(GRADE_KEYS[g])

export type HistoryEntry =
  | { kind: 'review'; at: Date; rating: Grade; label: string; direction: StoredCard['direction']; first: boolean }
  | { kind: 'reset'; at: Date }

/** Historique d'un mot, du plus récent au plus ancien, avec la réinitialisation éventuelle. */
export function itemHistory(cards: StoredCard[], log: ReviewLogEntry[]): HistoryEntry[] {
  const dir = (cardId: string) => (cardId.endsWith('#prod') ? 'prod' : 'rec') as StoredCard['direction']
  const out: HistoryEntry[] = log.map((l) => ({
    kind: 'review',
    at: l.reviewedAt,
    rating: l.rating,
    label: gradeLabel(l.rating),
    direction: dir(l.cardId),
    first: l.stateBefore === State.New,
  }))
  for (const c of cards) if (c.resetAt) out.push({ kind: 'reset', at: c.resetAt })
  return out.sort((a, b) => b.at.getTime() - a.at.getTime())
}

/** Prochaine échéance d'un mot : la plus proche parmi ses cartes actives déjà vues. */
export function nextDue(cards: StoredCard[]): Date | undefined {
  const seen = cards.filter((c) => !c.suspended && !isNew(c))
  if (!seen.length) return undefined
  return new Date(Math.min(...seen.map((c) => c.due.getTime())))
}
