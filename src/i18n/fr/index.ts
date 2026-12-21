// Catalogue français : la référence. Un fichier par domaine d'écran ; ajouter un domaine ici le rend disponible à `t()`.
import { accueil } from './accueil'
import { langues, nav } from './nav'
import { apprendre, gramTheme, lecon } from './apprendre'
import { commun, erreurs, fiche, formes, genre, memo, mesCartes, pointsFaibles, session } from './cartes'
import { conjSession } from './conjSession'
import { conj } from './conj'
import { alliesCourt, exercices, feteFin, filDuJour, jeuTrous, jeuVendange, marche, scene, sessionJour, stepper } from './jour'
import { alliesNom, histoires, lecteur, lireParler, repeter } from './lire'
import { onboarding, placementResult, placementTest } from './onboarding'
import { allie, carnetFamille, etapeVoyage, recompense, stageStrip, voyage } from './voyage'
import { achatScene, boutique, boutiqueVestiaire, lei, objetFiche, vestiaire } from './boutique'
import { gramSession } from './gramSession'
import { competences, cecr, infoSheet, periodes, profil, reglages, stats } from './profil'
import { quiz } from './quiz'
import { reviser } from './reviser'

export const fr = { nav, langues, accueil, reviser, quiz, commun, genre, formes, session, mesCartes, pointsFaibles, fiche, erreurs, memo, apprendre, lecon, gramTheme, gramSession, conj, conjSession, periodes, competences, profil, stats, infoSheet, cecr, reglages, stepper, sessionJour, filDuJour, alliesCourt, scene, exercices, jeuTrous, jeuVendange, feteFin, marche, alliesNom, lireParler, histoires, lecteur, repeter, onboarding, placementTest, placementResult, voyage, etapeVoyage, recompense, allie, carnetFamille, stageStrip, boutique, boutiqueVestiaire, vestiaire, objetFiche, achatScene, lei } as const
