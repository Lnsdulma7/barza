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
 * Installe ou met à jour un lot de packs embarqués (sans créer de cartes). Idempotent. Ne lit que les lignes des packs du lot :
 * installer les packs par lots de quelques dizaines garde la mémoire basse (l'installation d'un seul bloc la saturait).
 * `forcer` : réécrit les packs donnés même si leur version n'a pas changé (leur contenu a changé, voir db/packs-sync.ts).
 */
export async function installEmbeddedPacks(packs: Pack[], base: BarzaDB = db, now = new Date(), glossUi?: string, forcer = false) {
  await base.transaction('rw', [base.packs], async () => {
    const lignes = await base.packs.bulkGet(packs.map((p) => p.pack.id))
    const aEcrire: InstalledPack[] = []
    for (const [i, pack] of packs.entries()) {
      const installed = lignes[i]
      if (forcer || !installed || compareSemver(pack.pack.version, installed.version) !== 0 || installed.source !== 'embarqué' || installed.data?.formatVersion !== pack.formatVersion || (glossUi !== undefined && installed.glossUi !== glossUi)) {
        if (installed?.source === 'importé' && compareSemver(installed.version, pack.pack.version) > 0) continue
        const row: InstalledPack = { id: pack.pack.id, version: pack.pack.version, source: 'embarqué', installedAt: now, data: pack, ...(glossUi !== undefined ? { glossUi } : {}) }
        aEcrire.push(row)
      }
    }
    if (aEcrire.length) await base.packs.bulkPut(aEcrire)
  })
}

/**
 * Les packs à recopier : ceux qui ne sont pas (ou plus) en base, ceux sans empreinte connue (développement) et ceux dont
 * l'empreinte enregistrée n'est plus celle attendue. `attendues` : id du pack -> empreinte attendue (`undefined` = inconnue).
 * Ne lit que les clés de la table, jamais le contenu des packs.
 */
export async function packsARecopier(attendues: ReadonlyMap<string, string | undefined>, enregistrees: Readonly<Record<string, string>>, base: BarzaDB = db): Promise<string[]> {
  const enBase = new Set((await base.packs.toCollection().primaryKeys()) as string[])
  return [...attendues].filter(([id, attendue]) => attendue === undefined || !enBase.has(id) || enregistrees[id] !== attendue).map(([id]) => id)
}

/** Crée les cartes manquantes de la langue apprise (changer de langue relance cette étape). Ne modifie jamais une carte existante. */
export async function createMissingCards(base: BarzaDB = db, now = new Date()) {
  let created = 0
  const packs = (await readPacks(base, [getTargetLang()])).filter((x) => x.data.lang === getTargetLang())
  await base.transaction('rw', [base.cards], async () => {
    const existing = new Set((await base.cards.toCollection().primaryKeys()) as string[])
    for (const p of packs) {
      const fresh = cardsToCreate(p.data, existing, now)
      fresh.forEach((c) => existing.add(c.id))
      created += fresh.length
      if (fresh.length) await base.cards.bulkAdd(fresh)
    }
  })
  return { created }
}

/**
 * Installe ou met à jour les packs embarqués, puis crée les cartes manquantes.
 * Idempotent : peut tourner à chaque démarrage. Ne modifie jamais une carte existante.
 */
export async function syncEmbeddedPacks(packs: Pack[], base: BarzaDB = db, now = new Date(), glossUi?: string) {
  await installEmbeddedPacks(packs, base, now, glossUi)
  return createMissingCards(base, now)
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
