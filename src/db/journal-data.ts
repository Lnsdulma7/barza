// Journal d'écriture côté base locale : textes, plafond du jour de la correction, formes ajoutées aux révisions.
import type { Pack, PhraseItem } from '../engine/content-types'
import { addJournalUse, serializeCorrection, type JournalCorrection, type JournalKeep, type JournalUsage } from '../engine/journal'
import { getTargetLang } from '../engine/langs'
import { cardId, newCard } from '../engine/srs'
import { db, DEFAULT_PROFILE, type BarzaDB, type JournalEntry } from './db'

/** Un pack par langue apprise : les formes gardées restent dans la langue du texte. */
export const journalPackId = (lang: string) => `user.journal.${lang}`

export const listJournal = (base: BarzaDB = db): Promise<JournalEntry[]> => base.journal.orderBy('updatedAt').reverse().toArray()
export const getJournalEntry = (id: string, base: BarzaDB = db) => base.journal.get(id)

/** Enregistre un texte (brouillon ou corrigé). Sans `id`, crée une entrée. */
export async function saveJournalEntry(e: { id?: string; prompt?: string; text: string; correction?: JournalCorrection }, now = new Date(), base: BarzaDB = db): Promise<JournalEntry> {
  const old = e.id ? await base.journal.get(e.id) : undefined
  const entry: JournalEntry = {
    id: old?.id ?? e.id ?? crypto.randomUUID(),
    prompt: old?.prompt ?? e.prompt,
    text: e.text,
    correction: e.correction ? serializeCorrection(e.correction) : undefined,
    createdAt: old?.createdAt ?? now,
    updatedAt: now,
  }
  await base.journal.put(entry)
  return entry
}

export async function loadJournalUsage(base: BarzaDB = db): Promise<JournalUsage | undefined> {
  return (await base.profile.get('me'))?.journalAi
}

/** Compte une correction réussie dans le plafond du jour. */
export async function countJournalUse(day: string, base: BarzaDB = db): Promise<JournalUsage> {
  return base.transaction('rw', base.profile, async () => {
    const cur = (await base.profile.get('me')) ?? DEFAULT_PROFILE
    const journalAi = addJournalUse(cur.journalAi, day)
    await base.profile.put({ ...cur, journalAi })
    return journalAi
  })
}

const itemId = (k: JournalKeep) => `exp.user.journal.${slug(k.text) || k.text.length}`
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/**
 * Ajoute les formes à retenir aux révisions : elles vont dans un pack à elles (« Mes corrections »), dont les cartes
 * sont créées en priorité. Une forme déjà présente n'est pas recréée. Rend le nombre de cartes ajoutées.
 */
export async function addJournalKeep(keep: JournalKeep[], now = new Date(), base: BarzaDB = db): Promise<number> {
  const lang = getTargetLang()
  const packId = journalPackId(lang)
  return base.transaction('rw', [base.packs, base.cards], async () => {
    const installed = await base.packs.get(packId)
    const pack: Pack = installed?.data ?? {
      formatVersion: 3, lang, sources: ['fr'],
      pack: { id: packId, version: '1.0.0', title: { fr: 'Mes corrections', en: 'My corrections' }, level: 'B1', tags: ['journal'], reviewedAt: now.toISOString().slice(0, 10), changelog: [] },
      items: [],
    }
    const have = new Set(pack.items.map((i) => i.id))
    const items: PhraseItem[] = keep.flatMap((k) => {
      const id = itemId(k)
      return have.has(id) ? [] : [{ type: 'phrase' as const, id, level: 'B1' as const, tags: ['journal'], fr: k.fr, text: k.text, examples: [] }]
    })
    const ids = keep.map(itemId)
    if (items.length) await base.packs.put({ id: packId, version: pack.pack.version, source: 'importé', installedAt: now, data: { ...pack, items: [...pack.items, ...items] } })
    const cards = await base.cards.bulkGet(ids.map((i) => cardId(i, 'rec')))
    const fresh = ids.filter((_, i) => !cards[i]).map((id, i) => ({ ...newCard(id, 'rec', new Date(now.getTime() + i)), picked: true }))
    if (fresh.length) await base.cards.bulkAdd(fresh)
    return fresh.length
  })
}
