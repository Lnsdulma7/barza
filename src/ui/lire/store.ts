// Lire & parler (v0.16) : progression des histoires en direct, index des mots de tous les packs.
import { liveQuery } from 'dexie'
import { readPacks } from '../../db/packs-cache'
import { packsReady } from '../../db/startup'
import { db } from '../../db/db'
import { BOOT_TARGET_LANG } from '../../engine/langs'
import { enLangueInterface, estRetenu, indexItems, type CardItem } from '../../engine/packs'
import { loadStoriesProgress } from '../../db/histoires-data'

export const storiesLive = () => liveQuery(() => loadStoriesProgress())
/**
 * Tous les mots et expressions de la langue apprise, y compris ceux des packs « à la demande » (fiche d'un mot touché) :
 * une histoire ne cite que les mots de sa propre langue.
 */
export const ALL_ITEMS = new Map<string, CardItem>()
/** Se résout quand ALL_ITEMS est rempli (les packs sont chargés à la demande, après le premier affichage). */
export const itemsReady: Promise<void> = packsReady.then(() => readPacks(db, [BOOT_TARGET_LANG])).then((rows) => {
  const packs = rows.map((r) => r.data)
  // Traductions dans la langue d'interface pour la langue apprise seulement : les autres packs ne servent pas ici.
  const visibles = packs.filter((p) => !estRetenu(p)).map((p) => (p.lang === BOOT_TARGET_LANG ? enLangueInterface(p) : p))
  for (const [id, it] of indexItems(visibles)) ALL_ITEMS.set(id, it)
})
