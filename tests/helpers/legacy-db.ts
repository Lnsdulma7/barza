// Base locale telle qu'avant le schéma 3 (versions 1 et 2 de db.ts), pour tester la mise à niveau.
import Dexie from 'dexie'

export const LEGACY_STORES_V1 = {
  packs: 'id',
  cards: 'id, itemId, due, leech',
  reviewLog: '++id, cardId, reviewedAt',
  attempts: '++id, itemId, at',
  errors: 'id, itemId, lastAt',
  xpLog: '++id, at',
  profile: 'id',
  achievements: 'id',
  canDo: 'id',
  journal: 'id, updatedAt',
  recordings: 'id, sentenceRef',
  settings: 'id',
}

export function legacyDbV2(name: string): Dexie {
  const d = new Dexie(name)
  d.version(1).stores(LEGACY_STORES_V1)
  d.version(2).stores({ skills: 'id, kind, ref, due' })
  return d
}
