// Recherche et filtres de Mes cartes, gardés le temps de la visite (retour depuis une fiche).
import { EMPTY_FILTERS, type CardFilters } from '../engine/cards-list'

export const cardFilters: CardFilters = $state({ ...EMPTY_FILTERS })
export const listView = $state({ scrollY: 0, shown: 100 })
