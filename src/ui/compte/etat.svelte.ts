// État du compte à l'écran, gardé dans le stockage local de l'appareil (jamais dans la sauvegarde exportée).
import { avecNom, compteActif, lireEtat, type EtatCompte } from '../../engine/compte'
import { t, type MessageKey } from '../../i18n'
import { phrase, type PhraseId } from '../../engine/phrases-langue'

const CLE = 'barza.compte.apercu'

function lire(): EtatCompte {
  try { return lireEtat(localStorage.getItem(CLE)) } catch { return { connus: [] } }
}

let etat = $state.raw<EtatCompte>(lire())

export const compte = {
  get actif() { return compteActif(etat) },
  get connus() { return etat.connus },
}

/** Prénom donné à la création du compte ; absent sans compte. */
export const prenomJoueur = (): string | undefined => compteActif(etat)?.prenom || undefined

/** Un message qui contient {nom}, avec ou sans prénom : « Bravo, Ana ! » ou « Bravo ! ». */
export const avecPrenom = (cle: MessageKey): string => avecNom(t(cle), prenomJoueur())
/** La même chose pour une phrase de Barza dans la langue apprise. */
export const phraseAvecPrenom = (id: PhraseId): string => avecNom(phrase(id), prenomJoueur())

export function changerCompte(suite: (e: EtatCompte) => EtatCompte): void {
  etat = suite(etat)
  try { localStorage.setItem(CLE, JSON.stringify(etat)) } catch { /* stockage indisponible : vaut pour ce lancement seulement */ }
}

/** Saisie en cours, partagée entre la page de l'adresse et celle du code. */
export const saisie = $state({ prenom: '', email: '', depuis: 'connexion' as 'connexion' | 'creer' })
