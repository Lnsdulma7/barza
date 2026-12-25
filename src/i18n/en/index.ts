// English catalogue of the interface. It must have exactly the keys of the French one (the type below checks it);
// Romanian content lines (`ro`) are learning content and stay as they are. Written by Claude, reviewed by an
// independent pass: it is NOT presented as a native text (project rule, 2026-12-21).
import type { fr } from '../fr'
import type { Message } from '../index'

type Translated<T> = T extends string
  ? string
  : T extends { readonly other: string }
    ? Message
    : { -readonly [K in keyof T]: Translated<T[K]> }

import { accueil } from './accueil'
import { langues, nav } from './nav'
import { apprendre, gramTheme, lecon } from './apprendre'
import { commun, erreurs, fiche, formes, genre, memo, mesCartes, pointsFaibles, session } from './cartes'
import { conjSession } from './conjSession'
import { conj } from './conj'
import { alliesCourt, exercices, feteFin, filDuJour, jeuTrous, jeuVendange, marche, explication, defiEssais, scene, sessionJour, stepper, ecouterScene, parler } from './jour'
import { conversation, convReglages, convTuile } from './conversation'
import { confidentialite } from './confidentialite'
import { journal } from './journal'
import { alliesNom, histoires, lecteur, lireParler, repeter } from './lire'
import { onboarding, placementResult, placementTest, testPause, langTiles, premiereLangue } from './onboarding'
import { bravo } from './bravo'
import { intro } from './intro'
import { objectif } from './objectif'
import { parcours } from './parcours'
import { vulpita } from './vulpita'
import { voix } from './voix'
import { allie, carnetFamille, etapeVoyage, filmsVille, recompense, stageStrip, voyage } from './voyage'
import { achatScene, boutique, boutiqueMoteur, boutiqueVestiaire, lei, objetFiche, vestiaire } from './boutique'
import { bossFin, bossIntro, bossVie, defiDialogue, superBossIntro } from './boss'
import { coeurPages, coeursFin, coeursLigne, perteCoeur, plusDeCoeurs, sac } from './coeurs'
import { calendrierFetes, fete, feteCard, feteFinFetes, feteGram, feteJour } from './fetes'
import { badgesFin, duelFin, fantomeChip, martisor, records, succes } from './succes'
import { duel } from './duel'
import { carteJeu, jeuDuJour, minijeuMoteur, marcheJeu, minijeuFin, tableauNombres, vendangeJeu } from './minijeu'
import { arrivee, capPage, gelPage, retourPage, revanchePage, seriePage } from './arrivee'
import { divMoteur } from './divMoteur'
import { rappelsMoteur } from './rappelsMoteur'
import { grammaireMoteur } from './grammaireMoteur'
import { voyageMoteur } from './voyageMoteur'
import { feteMoteur } from './fetesMoteur'
import { exploitMoteur, succesMoteur, tropheesMoteur } from './succesTrophees'
import { accessoires, bulles, cadres, catalogue, confettis, cris, objets, tenues, themeVara } from './catalogue'
import { cartesMoteur, erreursMoteur, initialesJours, intervalle } from './moteurProgression'
import { filJoursMoteur, objetsMoteur, praise, quizTypes, themes } from './moteurReponses'
import { encouragement, feuDeCamp, feuReactions, leconBlocs } from './accueilScene'
import { album, anneau, cigogne, escalier, ouverture, pickSheet, prochaineFete, skinFini, skinsLoot, updatePrompt, titresSeance, menuFete, modesConj } from './divers'
import { etagere, suggestionPages, tropheeGagne, vitrine } from './trophees'
import { degel, serieCal } from './gel'
import { celebration, chestStage, lootList, trail } from './celebration'
import { coffre, objetsBarre, pimenter, sablier } from './objets'
import { bareme, combo, gelInfo, goalSheet, minutes, xpCategorie, xpFin } from './xp'
import { gramSession } from './gramSession'
import { examen } from './examen'
import { competences, cecr, infoSheet, periodes, profil, reglages, stats } from './profil'
import { quiz } from './quiz'
import { reviser } from './reviser'

<<<<<<< HEAD
export const en: Translated<typeof fr> = { examen, nav, langues, accueil, reviser, quiz, commun, genre, formes, session, mesCartes, pointsFaibles, fiche, erreurs, memo, apprendre, lecon, gramTheme, gramSession, conj, conjSession, periodes, competences, profil, stats, infoSheet, cecr, reglages, stepper, sessionJour, filDuJour, alliesCourt, scene, ecouterScene, parler, exercices, jeuTrous, jeuVendange, feteFin, marche, defiEssais, explication, alliesNom, lireParler, histoires, lecteur, repeter, onboarding, placementTest, testPause, placementResult, voyage, etapeVoyage, recompense, allie, carnetFamille, stageStrip, boutique, boutiqueVestiaire, vestiaire, objetFiche, achatScene, lei, bossFin, bossIntro, bossVie, defiDialogue, superBossIntro, coeurPages, coeursLigne, coeursFin, perteCoeur, sac, plusDeCoeurs, calendrierFetes, fete, feteCard, feteFinFetes, feteGram, feteJour, succes, badgesFin, duelFin, fantomeChip, records, martisor, duel, carteJeu, jeuDuJour, vendangeJeu, marcheJeu, minijeuFin, tableauNombres, arrivee, retourPage, capPage, gelPage, seriePage, revanchePage, xpCategorie, bareme, combo, gelInfo, goalSheet, minutes, xpFin, coffre, objetsBarre, pimenter, sablier, celebration, chestStage, lootList, trail, degel, serieCal, etagere, tropheeGagne, vitrine, suggestionPages, cigogne, pickSheet, updatePrompt, album, skinFini, skinsLoot, anneau, escalier, prochaineFete, ouverture, encouragement, leconBlocs, feuDeCamp, feuReactions, praise, quizTypes, themes, filJoursMoteur, objetsMoteur, erreursMoteur, cartesMoteur, intervalle, initialesJours, catalogue, tenues, cadres, bulles, confettis, cris, themeVara, accessoires, objets, succesMoteur, tropheesMoteur, exploitMoteur, feteMoteur, voyageMoteur, grammaireMoteur, rappelsMoteur, divMoteur, boutiqueMoteur, minijeuMoteur, titresSeance, menuFete, modesConj, conversation, convReglages, convTuile, confidentialite, journal, langTiles, premiereLangue, intro, bravo, objectif, parcours, voix, vulpita }
=======
export const en: Translated<typeof fr> = { nav, langues, accueil, reviser, quiz, commun, genre, formes, session, mesCartes, pointsFaibles, fiche, erreurs, memo, apprendre, lecon, gramTheme, gramSession, conj, conjSession, periodes, competences, profil, stats, infoSheet, cecr, reglages, stepper, sessionJour, filDuJour, alliesCourt, scene, ecouterScene, parler, exercices, jeuTrous, jeuVendange, feteFin, marche, defiEssais, explication, alliesNom, lireParler, histoires, lecteur, repeter, onboarding, placementTest, testPause, placementResult, voyage, etapeVoyage, recompense, allie, carnetFamille, stageStrip, boutique, boutiqueVestiaire, vestiaire, objetFiche, achatScene, lei, bossFin, bossIntro, bossVie, defiDialogue, superBossIntro, coeurPages, coeursLigne, coeursFin, perteCoeur, sac, plusDeCoeurs, calendrierFetes, fete, feteCard, feteFinFetes, feteGram, feteJour, succes, badgesFin, duelFin, fantomeChip, records, martisor, duel, carteJeu, jeuDuJour, vendangeJeu, marcheJeu, minijeuFin, tableauNombres, arrivee, retourPage, capPage, gelPage, seriePage, revanchePage, xpCategorie, bareme, combo, gelInfo, goalSheet, minutes, xpFin, coffre, objetsBarre, pimenter, sablier, celebration, chestStage, lootList, trail, degel, serieCal, etagere, tropheeGagne, vitrine, suggestionPages, cigogne, pickSheet, updatePrompt, album, skinFini, skinsLoot, anneau, escalier, prochaineFete, ouverture, encouragement, leconBlocs, feuDeCamp, feuReactions, praise, quizTypes, themes, filJoursMoteur, objetsMoteur, erreursMoteur, cartesMoteur, intervalle, initialesJours, catalogue, tenues, cadres, bulles, confettis, cris, themeVara, accessoires, objets, succesMoteur, tropheesMoteur, exploitMoteur, feteMoteur, voyageMoteur, grammaireMoteur, rappelsMoteur, divMoteur, boutiqueMoteur, minijeuMoteur, titresSeance, menuFete, modesConj, conversation, convReglages, convTuile, confidentialite, journal, langTiles, premiereLangue, intro, bravo, objectif, parcours, voix, vulpita, filmsVille }
>>>>>>> origin/main
