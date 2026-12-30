// Signaux de faiblesse des 7 derniers jours, pour les pages de suggestion (engine/suggestions.ts). Lecture seule.
import { readCards, readPacks } from './packs-cache'
import { tx } from '../engine/langs'
import { indexGrammar, recentMisses } from '../engine/grammar'
import { TENSE_BY_ID } from '../engine/conj'
import { themeLabel } from '../engine/themes'
import { indexItems, themeOf, packsOfLang } from '../engine/packs'
import { oralOuvert } from '../engine/offre'
import { conjSignal, gramSignal, oralSignal, quizSignal, WINDOW_DAYS, type Signal } from '../engine/suggestions'
import { db } from './db'

const DAY = 86_400_000

export async function loadSignals(now = new Date(), base = db): Promise<Signal[]> {
  const from = new Date(now.getTime() - WINDOW_DAYS * DAY)
  const [packs, attempts, cards, recs] = await Promise.all([
    readPacks(base),
    base.attempts.where('at').above(from).toArray(),
    readCards(base),
    base.recordings.toArray(),
  ])
  const data = packsOfLang(packs.map((p) => p.data))
  const out: Signal[] = []

  const idx = indexGrammar(data)
  const title = new Map(idx.lessons.map((l) => [l.id, tx(l.title)]))
  const g = gramSignal(recentMisses(attempts, idx, from), (id) => title.get(id))
  if (g) out.push(g)

  const c = conjSignal(attempts, now, (t) => TENSE_BY_ID[t as keyof typeof TENSE_BY_ID]?.label)
  if (c) out.push(c)

  const items = indexItems(data)
  const vocab = [...items.values()].map((it) => ({ id: it.id, themes: [themeOf(it)].filter((t): t is string => !!t) }))
  // En retard : déjà révisé et échéance dépassée depuis plus d'un jour.
  const late = new Set(cards.filter((k) => k.reps > 0 && !k.suspended && k.due.getTime() < now.getTime() - DAY).map((k) => k.itemId))
  const q = quizSignal(vocab, attempts, late, now, (t) => themeLabel(t.replace(/ /g, '-')))
  if (q) out.push(q)

  // Pas de rappel « répète à voix haute » tant que l'oral est fermé.
  const o = oralOuvert() ? oralSignal(recs, now) : undefined
  if (o) out.push(o)
  return out
}
