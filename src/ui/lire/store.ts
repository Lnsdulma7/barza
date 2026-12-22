// Lire & parler (v0.16) : progression des histoires en direct, index des mots de tous les packs.
import { liveQuery } from 'dexie'
import { EMBEDDED_PACKS } from '../../content/embedded'
import { indexItems } from '../../engine/packs'
import { loadStoriesProgress } from '../../db/histoires-data'

export const storiesLive = () => liveQuery(() => loadStoriesProgress())
/**
 * Tous les mots et expressions, y compris ceux des packs « à la demande » (fiche d'un mot touché). Toutes langues
 * confondues, volontairement : les IDs sont uniques (préfixe de langue) et une histoire ne cite que ses propres mots.
 */
export const ALL_ITEMS = indexItems(EMBEDDED_PACKS)
