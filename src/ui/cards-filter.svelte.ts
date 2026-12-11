// Recherche et filtres de Mes cartes, gardés le temps de la visite (retour depuis une fiche).
import { EMPTY_FILTERS, type CardFilters } from '../engine/cards-list'

export const cardFilters: CardFilters = $state({ ...EMPTY_FILTERS })
/** `from` : écran d'où vient la liste (« mots vus » du Profil ramène au Profil). */
export const listView = $state<{ scrollY: number; shown: number; from: 'reviser' | 'profil' }>({ scrollY: 0, shown: 100, from: 'reviser' })

/** « mots vus » du Profil : Mes cartes filtré sur les mots déjà vus, les plus récents d'abord (maquette K4). */
export function openSeenWords() {
  Object.assign(cardFilters, { ...EMPTY_FILTERS, status: 'vus' })
  Object.assign(listView, { scrollY: 0, shown: 100, from: 'profil' })
}
