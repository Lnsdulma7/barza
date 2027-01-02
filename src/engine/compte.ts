// Compte facultatif : la personne connectée et les comptes connus de ce téléphone.
// Règle : se connecter, se déconnecter ou retirer un compte ne touche JAMAIS à la progression (base locale). Ces fonctions ne
// manipulent que la petite liste ci-dessous, gardée à part de la sauvegarde.

export type Methode = 'email' | 'google' | 'apple'
export interface Compte { prenom: string; email: string; methode: Methode }
export interface EtatCompte {
  /** Adresse du compte connecté ; absente = sans compte. */
  actif?: string
  /** Comptes déjà utilisés sur ce téléphone, le plus récent d'abord. */
  connus: Compte[]
}

export const LONGUEUR_CODE = 6
/** Attente avant de pouvoir redemander un code, en secondes. */
export const ATTENTE_CODE = 60
const VIDE: EtatCompte = { connus: [] }

/** Une adresse plausible ; la vraie preuve est le code reçu. */
export const emailValide = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
export const normaliserEmail = (email: string): string => email.trim().toLowerCase()
/** Garde les chiffres d'un code tapé ou collé (« 482 913 »). */
export const chiffres = (texte: string): string => texte.replace(/\D/g, '').slice(0, LONGUEUR_CODE)

export const compteActif = (e: EtatCompte): Compte | undefined => e.connus.find((c) => c.email === e.actif)

/** Connecte un compte. Sans prénom (simple connexion), celui déjà connu est gardé. */
export function connecter(e: EtatCompte, compte: Compte): EtatCompte {
  const email = normaliserEmail(compte.email)
  const avant = e.connus.find((c) => c.email === email)
  const fiche = { ...compte, email, prenom: compte.prenom.trim() || avant?.prenom || '' }
  return { actif: email, connus: [fiche, ...e.connus.filter((c) => c.email !== email)] }
}

export const deconnecter = (e: EtatCompte): EtatCompte => ({ connus: e.connus })

/** Oublie un compte sur ce téléphone, et le déconnecte s'il était ouvert. */
export function retirer(e: EtatCompte, email: string): EtatCompte {
  const connus = e.connus.filter((c) => c.email !== email)
  return e.actif && e.actif !== email ? { actif: e.actif, connus } : { connus }
}

const METHODES: readonly string[] = ['email', 'google', 'apple'] satisfies Methode[]
const estCompte = (c: unknown): c is Compte => {
  const x = c as Compte | null
  return !!x && typeof x.prenom === 'string' && typeof x.email === 'string' && METHODES.includes(x.methode)
}

/** Relit l'état enregistré ; tout ce qui n'a pas la bonne forme est ignoré. */
export function lireEtat(brut: string | null): EtatCompte {
  try {
    const x = JSON.parse(brut ?? '{}') as Partial<EtatCompte> | null
    const connus = Array.isArray(x?.connus) ? x.connus.filter(estCompte) : []
    return connus.some((c) => c.email === x?.actif) ? { actif: x?.actif, connus } : { connus }
  } catch {
    return VIDE
  }
}

/** « Bravo, {nom} ! » avec le prénom, ou « Bravo ! » quand on ne le connaît pas. */
export const avecNom = (texte: string, nom?: string): string =>
  nom ? texte.replace('{nom}', () => nom) : texte.replace(/[\s,、]*\{nom\}(さん| 씨)?/, '')
