// Ce que la personne a fait dans l'aperçu (pseudo, ami accepté, ligue rejointe). Gardé à part de la sauvegarde :
// ce ne sont pas des données de progression, et rien ne part sur le réseau.
import type { Foulard } from '../../engine/social'

interface Etat {
  /** Vide tant qu'aucun pseudo n'a été choisi : l'onglet Amis montre alors la première visite. */
  pseudo: string
  foulard: Foulard
  amis: boolean
  ligue: boolean
}

const CLE = 'storklang.social.apercu'
export const PSEUDO_DEFAUT = 'Barza34'
const VIDE: Etat = { pseudo: '', foulard: 'leo', amis: false, ligue: false }

function lire(): Etat {
  try {
    return { ...VIDE, ...(JSON.parse(localStorage.getItem(CLE) ?? '{}') as Partial<Etat>) }
  } catch {
    return { ...VIDE }
  }
}

export const etat = $state<Etat>(lire())

export function changer(maj: Partial<Etat>): void {
  Object.assign(etat, maj)
  try {
    localStorage.setItem(CLE, JSON.stringify(etat))
  } catch {
    /* stockage indisponible : l'aperçu repart de zéro au prochain lancement */
  }
}
