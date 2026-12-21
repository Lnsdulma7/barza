// Catalogue français : la référence. Un fichier par domaine d'écran ; ajouter un domaine ici le rend disponible à `t()`.
import { accueil } from './accueil'
import { langues, nav } from './nav'

export const fr = { nav, langues, accueil } as const
