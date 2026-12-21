// Catalogue français : la référence. Un fichier par domaine d'écran ; ajouter un domaine ici le rend disponible à `t()`.
import { accueil } from './accueil'
import { langues, nav } from './nav'
import { reviser } from './reviser'

export const fr = { nav, langues, accueil, reviser } as const
