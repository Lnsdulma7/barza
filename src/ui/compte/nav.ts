// Aller d'une page du compte à l'autre : par l'adresse depuis le Profil, sur place depuis la scène d'intro (premier lancement).
import { createContext } from 'svelte'

export type PageCompte = 'compte' | 'entree' | 'connexion' | 'code' | 'creer' | 'retour' | 'depart' | 'gerer' | 'supprimer' | 'choisir'
export interface NavCompte {
  /** `remplacer` : sans laisser la page courante dans l'historique. */
  aller: (page: PageCompte, remplacer?: boolean) => void
  /** Quitte les pages du compte sans rien changer (flèche de la première page). */
  sortir: () => void
  /** La personne vient de se connecter, ou choisit de continuer sans compte. */
  fini: () => void
  /** Premier lancement : pas de Profil derrière. */
  premier: boolean
}
export const [lireNav, poserNav] = createContext<NavCompte>()
