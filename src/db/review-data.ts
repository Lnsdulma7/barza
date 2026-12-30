// Lectures pour les écrans de révision (requêtes Dexie réutilisées par l'accueil et l'onglet Réviser).
import { readCards, readPacks } from './packs-cache'
import { indexItems, packsOfLang } from '../engine/packs'
import { startOfDay } from '../engine/queue'
import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS } from './db'
import { packsReady } from './startup'

export async function loadReviewContext(now = new Date()) {
  await packsReady
  const [cards, packs, todayLog, settings, profile] = await Promise.all([
    readCards(db),
    readPacks(db),
    db.reviewLog.where('reviewedAt').aboveOrEqual(startOfDay(now)).toArray(),
    db.settings.get('me'),
    db.profile.get('me'),
  ])
  const items = indexItems(packsOfLang(packs.map((p) => p.data)), new Set(cards.map((c) => c.itemId)))
  return {
    cards,
    items,
    liveItems: new Set(items.keys()),
    packCount: packs.length,
    todayLog,
    settings: { ...DEFAULT_SETTINGS, ...settings },
    profile: { ...DEFAULT_PROFILE, ...profile },
  }
}

export type ReviewContext = Awaited<ReturnType<typeof loadReviewContext>>
