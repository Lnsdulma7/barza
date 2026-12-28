// Cliquet « plus de français en dur » : les écrans listés ici ont leurs textes dans le catalogue (src/i18n/fr/).
// Un texte écrit directement dans le gabarit ou dans un attribut (aria-label, title, alt, placeholder) fait échouer le test.
// Ajouter un fichier à la liste quand on l'a extrait ; ne jamais en retirer.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const EXTRACTED = [
  'src/ui/suivi/Suivi.svelte', 'src/ui/suivi/Tableau.svelte', 'src/ui/suivi/Bravo.svelte', 'src/ui/suivi/Objectif.svelte', 'src/ui/suivi/Bilans.svelte', 'src/ui/suivi/Ajouter.svelte',
  'src/ui/compte/Apercu.svelte', 'src/ui/compte/Champ.svelte', 'src/ui/compte/Choisir.svelte', 'src/ui/compte/Code.svelte', 'src/ui/compte/Compte.svelte', 'src/ui/compte/Connexion.svelte', 'src/ui/compte/Deconnexion.svelte', 'src/ui/compte/Entree.svelte', 'src/ui/compte/Gerer.svelte', 'src/ui/compte/Haut.svelte', 'src/ui/compte/Ligne.svelte', 'src/ui/compte/Marques.svelte', 'src/ui/compte/Page.svelte', 'src/ui/compte/Portrait.svelte', 'src/ui/compte/Retour.svelte', 'src/ui/compte/Salut.svelte', 'src/ui/compte/Supprimer.svelte', 
  'src/ui/social/Avatar.svelte', 'src/ui/social/Bientot.svelte', 'src/ui/social/BoutonAjouter.svelte', 'src/ui/social/Debut.svelte', 'src/ui/social/Defi.svelte', 'src/ui/social/Entete.svelte', 'src/ui/social/Inviter.svelte', 'src/ui/social/Oeufs.svelte', 'src/ui/social/Oiseau.svelte', 'src/ui/social/Onglets.svelte', 'src/ui/social/Promesses.svelte', 'src/ui/social/Pseudo.svelte', 'src/ui/social/Social.svelte', 'src/ui/social/Vide.svelte', 'src/ui/social/ligue/Embleme.svelte', 'src/ui/social/ligue/Entree.svelte', 'src/ui/social/ligue/FinSemaine.svelte', 'src/ui/social/ligue/Ligne.svelte', 'src/ui/social/ligue/Ligue.svelte', 'src/ui/social/ligue/Rangs.svelte', 'src/ui/social/ligue/Semaine.svelte', 'src/ui/social/ligue/Zone.svelte', 'src/ui/social/nid/Amis.svelte', 'src/ui/social/nid/Brins.svelte', 'src/ui/social/nid/CarteAmi.svelte', 'src/ui/social/nid/Ciel.svelte', 'src/ui/social/nid/FicheAmi.svelte', 'src/ui/social/nid/MotsBravo.svelte', 'src/ui/social/nid/Nid.svelte', 'src/ui/social/nid/Scene.svelte',
  'src/ui/plus/Abonnement.svelte', 'src/ui/plus/Rappel.svelte', 'src/ui/plus/Comparaison.svelte', 'src/ui/plus/Choix.svelte', 'src/ui/plus/Bienvenue.svelte', 'src/ui/plus/Parcours.svelte', 'src/ui/plus/Retour.svelte', 'src/ui/plus/BarzaFilm.svelte', 'src/ui/Plus.svelte', 'src/ui/Etiquette.svelte', 'src/ui/celebration/objectif/Objectif.svelte', 'src/ui/TabBar.svelte', 'src/ui/screens/Accueil.svelte', 'src/ui/screens/Reviser.svelte', 'src/ui/screens/Quiz.svelte', 'src/ui/QuizSheet.svelte',
  'src/ui/screens/Session.svelte', 'src/ui/screens/MesCartes.svelte', 'src/ui/screens/PointsFaibles.svelte',
  'src/ui/screens/FicheCarte.svelte', 'src/ui/screens/Erreurs.svelte', 'src/ui/screens/Memo.svelte',
  'src/ui/apprendre/Portes.svelte', 'src/ui/apprendre/PorteGrammaire.svelte', 'src/ui/apprendre/PorteConjugaison.svelte', 'src/ui/apprendre/Ligne.svelte', 'src/ui/screens/Lecon.svelte', 'src/ui/screens/GramTheme.svelte',
  'src/ui/screens/GramSession.svelte',
  'src/ui/conj/ConjTemps.svelte', 'src/ui/conj/ConjVerbe.svelte', 'src/ui/conj/ConjVerbes.svelte',
  'src/ui/conj/PreparerSheet.svelte', 'src/ui/conj/BossIntro.svelte', 'src/ui/conj/BossTemps.svelte', 'src/ui/conj/ConjSession.svelte',
  'src/ui/screens/Profil.svelte', 'src/ui/screens/Progression.svelte', 'src/ui/screens/Cecr.svelte', 'src/ui/screens/Reglages.svelte',
  'src/ui/progress/InfoSheet.svelte', 'src/ui/progress/SubHead.svelte',
  'src/ui/jour/Stepper.svelte', 'src/ui/jour/SessionJour.svelte', 'src/ui/jour/FilDuJour.svelte',
  'src/ui/jour/Scene.svelte', 'src/ui/jour/Ecouter.svelte', 'src/ui/jour/Parler.svelte', 'src/ui/jour/Exercices.svelte', 'src/ui/jour/JeuTrous.svelte', 'src/ui/jour/JeuVendange.svelte', 'src/ui/jour/FeteFin.svelte', 'src/ui/jour/Marche.svelte',
  'src/ui/conversation/Conversation.svelte', 'src/ui/conversation/InfoPage.svelte', 'src/ui/screens/Confidentialite.svelte', 'src/ui/conversation/Revue.svelte', 'src/ui/conversation/Fin.svelte', 'src/ui/lire/LireParler.svelte', 'src/ui/lire/Histoires.svelte', 'src/ui/lire/Lecteur.svelte', 'src/ui/lire/Repeter.svelte',
  'src/ui/intro/Intro.svelte',
  'src/ui/onboarding/Onboarding.svelte', 'src/ui/onboarding/PlacementTest.svelte', 'src/ui/onboarding/PlacementResult.svelte', 'src/ui/accueil/TestEnPause.svelte',
  'src/ui/onboarding/etapes/Haut.svelte', 'src/ui/onboarding/etapes/Bulle.svelte', 'src/ui/onboarding/etapes/Ressenti.svelte', 'src/ui/onboarding/etapes/Raisons.svelte', 'src/ui/onboarding/etapes/Encouragement.svelte', 'src/ui/onboarding/etapes/Rythme.svelte', 'src/ui/onboarding/etapes/Represente.svelte', 'src/ui/onboarding/etapes/Promesse.svelte',
  'src/ui/voyage/Voyage.svelte', 'src/ui/voyage/Etape.svelte', 'src/ui/voyage/Recompense.svelte', 'src/ui/voyage/Allie.svelte', 'src/ui/voyage/Carnet.svelte', 'src/ui/voyage/StageStrip.svelte',
  'src/ui/boutique/Boutique.svelte', 'src/ui/boutique/BoutiqueVestiaire.svelte', 'src/ui/boutique/Vestiaire.svelte', 'src/ui/boutique/ObjetFiche.svelte', 'src/ui/boutique/AchatScene.svelte',
  'src/ui/lei/NoteFin.svelte', 'src/ui/lei/LeiBareme.svelte', 'src/ui/lei/TasDePieces.svelte',
  'src/ui/boss/BossFin.svelte', 'src/ui/boss/BossIntro.svelte', 'src/ui/boss/DefiDialogue.svelte', 'src/ui/boss/SuperBossIntro.svelte',
  'src/ui/coeurs/CoeurPages.svelte', 'src/ui/coeurs/CoeursFin.svelte', 'src/ui/coeurs/CoeursLigne.svelte', 'src/ui/coeurs/PerteCoeur.svelte', 'src/ui/coeurs/Sac.svelte', 'src/ui/coeurs/PlusDeCoeurs.svelte',
  'src/ui/fetes/Calendrier.svelte', 'src/ui/fetes/Fete.svelte', 'src/ui/fetes/FeteCard.svelte', 'src/ui/fetes/FeteFin.svelte', 'src/ui/fetes/FeteGram.svelte', 'src/ui/fetes/FeteJour.svelte',
  'src/ui/succes/Succes.svelte', 'src/ui/succes/BadgesFin.svelte', 'src/ui/succes/DuelFin.svelte', 'src/ui/succes/FantomeChip.svelte', 'src/ui/succes/Records.svelte', 'src/ui/succes/Martisor.svelte', 'src/ui/duel/Duel.svelte',
  'src/ui/minijeu/CarteJeu.svelte', 'src/ui/minijeu/Fin.svelte', 'src/ui/minijeu/JeuDuJour.svelte', 'src/ui/minijeu/Marche.svelte', 'src/ui/minijeu/TableauNombres.svelte', 'src/ui/minijeu/Vendange.svelte',
  'src/ui/objets/Coffre.svelte',
  'src/ui/objets/ObjetsBarre.svelte',
  'src/ui/objets/Pimenter.svelte',
  'src/ui/objets/Sablier.svelte',
  'src/ui/celebration/Celebration.svelte',
  'src/ui/celebration/ChestStage.svelte',
  'src/ui/celebration/LootList.svelte',
  'src/ui/celebration/Trail.svelte',
  'src/ui/gel/Degel.svelte',
  'src/ui/calendrier/Serie.svelte',
  'src/ui/trophees/Etagere.svelte',
  'src/ui/trophees/TropheeGagne.svelte',
  'src/ui/trophees/Vitrine.svelte',
  'src/ui/suggestions/SuggestionPages.svelte',
  'src/ui/Cigogne.svelte',
  'src/ui/PickSheet.svelte',
  'src/ui/UpdatePrompt.svelte',
  'src/ui/skins/Album.svelte',
  'src/ui/skins/SkinFini.svelte',
  'src/ui/skins/SkinsLoot.svelte',
  'src/ui/home/ProchaineFete.svelte',
  'src/ui/splash/Ouverture.svelte',
  'src/ui/EncouragementPage.svelte',
  'src/ui/LeconBlocs.svelte',
  'src/ui/home/FeuDeCamp.svelte',
  'src/ui/xp/Bareme.svelte',
  'src/ui/xp/MinutesSheet.svelte', 'src/ui/VoiceSheet.svelte',
  'src/ui/kit/MinutesChoices.svelte',
  'src/ui/xp/Combo.svelte',
  'src/ui/xp/ComboFete.svelte',
  'src/ui/xp/GelInfo.svelte',
  'src/ui/xp/XpFin.svelte',
  'src/ui/arrivee/Arrivee.svelte', 'src/ui/arrivee/RetourPage.svelte', 'src/ui/arrivee/CapPage.svelte', 'src/ui/arrivee/GelPage.svelte', 'src/ui/arrivee/RevanchePage.svelte', 'src/ui/arrivee/SeriePage.svelte']

/** Gabarit d'un fichier Svelte : tout sauf <script> et <style>, commentaires HTML et SVG retirés. */
function template(src: string): string {
  return src
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
}

/** Remplace chaque expression `{…}` (accolades imbriquées comprises) par `{}` : un `>` y est un opérateur, pas une balise. */
function stripExpressions(src: string): string {
  let out = ''
  let depth = 0
  for (const ch of src) {
    if (ch === '{') { if (depth++ === 0) out += '{}' }
    else if (ch === '}') depth = Math.max(0, depth - 1)
    else if (depth === 0) out += ch
  }
  return out
}

/** Textes écrits en dur : nœuds de texte (même après une expression `{…}`) et attributs d'accessibilité littéraux, même mêlés à une expression. */
export function hardcodedTexts(src: string): string[] {
  const tpl = stripExpressions(template(src))
  const found: string[] = []
  // Un sigle en majuscules (« MD », « RO ») est un code, pas une phrase.
  const letters = (x: string) => /\p{L}{2,}/u.test(x.replace(/\{\}/g, ' ')) && !/^[\p{Lu}\s{}]{1,6}$/u.test(x.trim())
  for (const m of tpl.matchAll(/(?:^|>)([^<>]+)(?=<|$)/g)) {
    if (letters(m[1])) found.push(m[1].trim())
  }
  for (const m of tpl.matchAll(/\b(?:aria-label|aria-description|aria-roledescription|aria-placeholder|title|alt|placeholder)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    const v = m[1] ?? m[2]
    if (letters(v)) found.push(v)
  }
  return found
}

describe('français en dur', () => {
  it('le détecteur voit un texte dans le gabarit et dans un attribut', () => {
    expect(hardcodedTexts('<span>Bonjour</span>')).toEqual(['Bonjour'])
    expect(hardcodedTexts('<button aria-label="Fermer">×</button>')).toEqual(['Fermer'])
    expect(hardcodedTexts('<span>{t("nav.accueil")}</span><b>{n}</b>')).toEqual([])
    expect(hardcodedTexts('<b>{n} mots</b>')).toEqual(['{} mots'])
    expect(hardcodedTexts('{#if a}Texte{/if}')).toEqual(['{}Texte{}'])
    expect(hardcodedTexts('<a aria-label="Série de {n} jours">x</a>')).toEqual(['Série de {} jours'])
  })

  for (const file of EXTRACTED) {
    it(`${file} n'a plus de texte en dur`, () => {
      expect(hardcodedTexts(readFileSync(file, 'utf8'))).toEqual([])
    })
  }
})
