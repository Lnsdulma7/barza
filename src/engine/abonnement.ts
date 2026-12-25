// Abonnement Plus : formules, prix, dates de l'essai et du rappel. Pur, sans affichage (voir ui/plus/).
// Les prix sont ceux décidés par Léo (2026-12-25) ; le paiement lui-même passera par le store (acheter()).

export type Formule = 'annuel' | 'mensuel' | 'famille'
export type Periode = 'an' | 'mois'

export const FORMULES: Record<Formule, { prix: number; periode: Periode }> = {
  annuel: { prix: 49.99, periode: 'an' },
  mensuel: { prix: 7.99, periode: 'mois' },
  famille: { prix: 79.99, periode: 'an' },
}
export const ORDRE_FORMULES: readonly Formule[] = ['annuel', 'mensuel', 'famille']

/** Durée de l'essai gratuit, en jours. */
export const ESSAI_JOURS = 7
/** Nombre de jours avant la fin de l'essai où l'on peut demander un rappel. */
export const RAPPELS_JOURS = [3, 2] as const
export type RappelJours = (typeof RAPPELS_JOURS)[number]

const JOUR_MS = 86_400_000
/** Ajoute des jours calendaires (le changement d'heure ne décale pas la date). */
export function ajouterJours(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}
/** Jour où l'essai se termine, et où l'abonnement commence. */
export const finEssai = (debut: Date): Date => ajouterJours(debut, ESSAI_JOURS)
/** Jour du rappel : `jours` jours avant la fin de l'essai. */
export const dateRappel = (debut: Date, jours: RappelJours): Date => ajouterJours(finEssai(debut), -jours)

/** Prix par mois d'une formule annuelle, arrondi au centime. */
export const prixParMois = (f: Formule): number => (FORMULES[f].periode === 'an' ? Math.round((FORMULES[f].prix / 12) * 100) / 100 : FORMULES[f].prix)

/** Nombre de jours entiers entre deux dates (minuit à minuit). */
export function joursEntre(a: Date, b: Date): number {
  const [x, y] = [new Date(a.getFullYear(), a.getMonth(), a.getDate()), new Date(b.getFullYear(), b.getMonth(), b.getDate())]
  return Math.round((y.getTime() - x.getTime()) / JOUR_MS)
}

const CLE_RAPPEL = 'storklang.plus.rappel'
/** Rappel choisi (3 jours avant par défaut). Gardé sur l'appareil ; la notification sera planifiée avec l'achat. */
export function lireRappel(): RappelJours {
  try {
    return localStorage.getItem(CLE_RAPPEL) === '2' ? 2 : 3
  } catch {
    return 3
  }
}
export function enregistrerRappel(jours: RappelJours): void {
  try {
    localStorage.setItem(CLE_RAPPEL, String(jours))
  } catch {
    /* stockage indisponible : le choix vaut pour cette fois seulement */
  }
}

export type Achat = 'ok' | 'indisponible'
/**
 * Ouvre la page de paiement du store pour la formule choisie (Apple ou Google, via RevenueCat).
 * Pas encore branché : il n'y a pas de compte développeur. Rend « ok » quand l'achat ou l'essai est confirmé.
 */
export async function acheter(_formule: Formule): Promise<Achat> {
  return 'indisponible'
}
