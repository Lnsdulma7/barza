// Lectures pour Mes cartes (R3) et la fiche carte (R4).
// Pas d'attente de `packsReady` ici : attendre une promesse hors Dexie fait perdre le suivi de liveQuery
// (l'écran ne se mettrait plus à jour). La synchro des packs écrit dans la base, ce qui relance la requête.
import { readCards, readPacks } from './packs-cache'
import { enLangueInterface, estRetenu, packsOfLang } from '../engine/packs'
import { cardId } from '../engine/srs'
import { db } from './db'

export async function loadCardsContext() {
  const [packs, cards] = await Promise.all([readPacks(db), readCards(db)])
  return { packs: packsOfLang(packs.map((p) => p.data)), cards }
}

export async function loadItemDetail(itemId: string) {
  const ids = [cardId(itemId, 'rec'), cardId(itemId, 'prod')]
  const [cards, log, packs] = await Promise.all([
    db.cards.where('itemId').equals(itemId).toArray(),
    db.reviewLog.where('cardId').anyOf(ids).toArray(),
    readPacks(db),
  ])
  // Tous les packs (sauf les niveaux retenus) : l'identifiant suffit à retrouver l'élément, quelle que soit sa langue.
  packsOfLang(packs.map((p) => p.data)) // la fiche nomme les thèmes du mot : il faut les paquets de la langue
  const pack = packs.find((p) => !estRetenu(p.data) && p.data.items.some((it) => it.id === itemId))
  return { cards, log, pack: pack && enLangueInterface(pack.data) }
}
