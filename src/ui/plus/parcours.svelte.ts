// Choix en cours dans le parcours d'abonnement (formule puis rappel), gardés d'une page à l'autre.
import { lireRappel, type Formule, type RappelJours } from '../../engine/abonnement'

export const parcours = $state<{ formule: Formule; rappel: RappelJours }>({ formule: 'annuel', rappel: lireRappel() })
