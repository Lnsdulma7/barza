// Point d'accroche du futur serveur de comptes. Pour l'instant tout est simulé sur le téléphone : aucun e-mail, aucun envoi.
// À l'ouverture (COMPTE_OUVERT, engine/offre.ts), seules ces fonctions changent ; les pages restent les mêmes.
import { connecter, deconnecter, LONGUEUR_CODE, retirer, type Compte } from '../../engine/compte'
import { changerCompte } from './etat.svelte'

/** Code toujours refusé en aperçu, pour voir le message d'erreur. */
const CODE_REFUSE = '0'.repeat(LONGUEUR_CODE)
const EXEMPLES = { google: 'exemple@gmail.com', apple: 'exemple@icloud.com' } as const

export async function demanderCode(_email: string): Promise<void> {
  /* simulé : rien n'est envoyé */
}

/** Vrai si le code est bon : la personne est alors connectée. */
export async function verifierCode(prenom: string, email: string, code: string): Promise<boolean> {
  if (code.length !== LONGUEUR_CODE || code === CODE_REFUSE) return false
  changerCompte((e) => connecter(e, { prenom, email, methode: 'email' }))
  return true
}

export async function continuerAvec(methode: 'google' | 'apple', prenom = ''): Promise<void> {
  changerCompte((e) => connecter(e, { prenom, email: EXEMPLES[methode], methode }))
}

/** Reprendre un compte déjà connu de ce téléphone. */
export async function reprendre(compte: Compte): Promise<void> {
  changerCompte((e) => connecter(e, compte))
}

export async function seDeconnecter(): Promise<void> {
  changerCompte(deconnecter)
}

/** Supprime le compte. La progression du téléphone n'est pas touchée. */
export async function supprimerCompte(email: string): Promise<void> {
  changerCompte((e) => retirer(e, email))
}

export const oublierCompte = (email: string): void => changerCompte((e) => retirer(e, email))
