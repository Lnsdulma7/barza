// État du compte à l'écran, gardé dans le stockage local de l'appareil (jamais dans la sauvegarde exportée).
import { compteActif, lireEtat, type EtatCompte } from '../../engine/compte'
import { t, type MessageKey } from '../../i18n'
import { tSplit } from '../../i18n/helpers'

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

/** « Bravo, {nom} ! » avec le prénom, ou « Bravo ! » quand on ne le connaît pas. */
export function avecPrenom(cle: MessageKey, variable = 'nom'): string {
  const prenom = prenomJoueur()
  if (prenom) return t(cle, { [variable]: prenom })
  const [avant, apres] = tSplit(cle, variable)
  return avant.replace(/[\s,]+$/, '') + apres
}

export function changerCompte(suite: (e: EtatCompte) => EtatCompte): void {
  etat = suite(etat)
  try { localStorage.setItem(CLE, JSON.stringify(etat)) } catch { /* stockage indisponible : vaut pour ce lancement seulement */ }
}

/** Saisie en cours, partagée entre la page de l'adresse et celle du code. */
export const saisie = $state({ prenom: '', email: '', depuis: 'connexion' as 'connexion' | 'creer' })
