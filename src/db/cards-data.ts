// Lectures pour Mes cartes (R3) et la fiche carte (R4).
// Pas d'attente de `packsReady` ici : attendre une promesse hors Dexie fait perdre le suivi de liveQuery
// (l'écran ne se mettrait plus à jour). La synchro des packs écrit dans la base, ce qui relance la requête.
import { cardId } from '../engine/srs'
import { db } from './db'

export async function loadCardsContext() {
  const [packs, cards] = await Promise.all([db.packs.toArray(), db.cards.toArray()])
  return { packs: packs.map((p) => p.data), cards }
}

export async function loadItemDetail(itemId: string) {
  const ids = [cardId(itemId, 'ro-fr'), cardId(itemId, 'fr-ro')]
  const [cards, log, packs] = await Promise.all([
    db.cards.where('itemId').equals(itemId).toArray(),
    db.reviewLog.where('cardId').anyOf(ids).toArray(),
    db.packs.toArray(),
  ])
  const pack = packs.find((p) => p.data.items.some((it) => it.id === itemId))
  return { cards, log, pack: pack?.data }
}
