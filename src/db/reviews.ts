// Opérations de révision sur la base locale. Chaque note est enregistrée tout de suite :
// quitter une session ne perd rien.
import type { Pack } from '../engine/content-types'
import { getTargetLang } from '../engine/langs'
import { cardsToCreate, compareSemver } from '../engine/packs'
import { cardId, review, type Grade, type StoredCard } from '../engine/srs'
import { makeScheduler, resetCard } from '../engine/srs'
import { db, type BarzaDB, type InstalledPack } from './db'
import { readPacks } from './packs-cache'

/**
 * Installe ou met à jour les packs embarqués, puis crée les cartes manquantes.
 * Idempotent : peut tourner à chaque démarrage. Ne modifie jamais une carte existante.
 */
export async function syncEmbeddedPacks(packs: Pack[], base: BarzaDB = db, now = new Date(), glossUi?: string) {
  let created = 0
  await base.transaction('rw', [base.packs, base.cards], async () => {
    // Une seule lecture des packs installés (toutes langues : on compare chacun à sa version embarquée), au lieu d'une lecture par pack puis d'une de plus.
    const byId = new Map<string, InstalledPack>((await readPacks(base, 'toutes')).map((p) => [p.id, p]))
    for (const pack of packs) {
      const installed = byId.get(pack.pack.id)
      if (!installed || compareSemver(pack.pack.version, installed.version) !== 0 || installed.source !== 'embarqué' || installed.data?.formatVersion !== pack.formatVersion || (glossUi !== undefined && installed.glossUi !== glossUi)) {
        if (installed?.source === 'importé' && compareSemver(installed.version, pack.pack.version) > 0) continue
        const row: InstalledPack = { id: pack.pack.id, version: pack.pack.version, source: 'embarqué', installedAt: now, data: pack, ...(glossUi !== undefined ? { glossUi } : {}) }
        await base.packs.put(row)
        byId.set(row.id, row)
      }
    }
    const all = [...byId.values()]
    const existing = new Set((await base.cards.toCollection().primaryKeys()) as string[])
    // Cartes créées seulement pour la langue apprise ; changer de langue relance cette synchronisation.
    for (const p of all.filter((x) => x.data.lang === getTargetLang())) {
      const fresh = cardsToCreate(p.data, existing, now)
      fresh.forEach((c) => existing.add(c.id))
      created += fresh.length
      if (fresh.length) await base.cards.bulkAdd(fresh)
    }
  })
  return { created }
}

/** Enregistre une note : carte mise à jour, journal, et carte FR→RO créée si elle vient d'être débloquée. */
export async function recordReview(
  card: StoredCard,
  rating: Grade,
  opts: { now?: Date; durationMs?: number; retention?: number; base?: BarzaDB } = {},
) {
  const base = opts.base ?? db
  const now = opts.now ?? new Date()
  return base.transaction('rw', [base.cards, base.reviewLog], async () => {
    const hasProductionCard = card.direction === 'rec' && !!(await base.cards.get(cardId(card.itemId, 'prod')))
    const r = review(card, rating, now, {
      scheduler: makeScheduler(opts.retention),
      hasProductionCard,
      durationMs: opts.durationMs,
    })
    await base.cards.put(r.card)
    await base.reviewLog.add(r.log)
    if (r.unlocked) await base.cards.add(r.unlocked)
    return r
  })
}

/** Suspendre (ou réactiver) des cartes : elles sortent des sessions, l'historique reste. */
export async function setSuspended(ids: string[], suspended: boolean, base: BarzaDB = db) {
  await base.cards.where('id').anyOf(ids).modify({ suspended })
}

/**
 * Réinitialise un mot : sa carte RO→FR redevient nouvelle et la carte FR→RO est retirée
 * (elle se redébloquera). Le journal des révisions est conservé.
 */
export async function resetItem(itemId: string, opts: { now?: Date; base?: BarzaDB } = {}) {
  const base = opts.base ?? db
  const now = opts.now ?? new Date()
  await base.transaction('rw', [base.cards], async () => {
    const recall = await base.cards.get(cardId(itemId, 'rec'))
    if (recall) await base.cards.put(resetCard(recall, now))
    await base.cards.delete(cardId(itemId, 'prod'))
  })
}
