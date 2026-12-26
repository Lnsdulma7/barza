// L'abonnement Plus tel que l'affichage le suit. La formule elle-même vit dans engine/offre.ts, que le moteur consulte aussi ;
// pour souscrire ou se désabonner depuis un écran, passer par souscrire.ts.
import type { Formule } from '../../engine/abonnement'
import { definirFormule, formuleEnCours } from '../../engine/offre'

const CLE_A_DECOUVRIR = 'storklang.plus.adecouvrir'

function lireADecouvrir(): boolean {
  try { return localStorage.getItem(CLE_A_DECOUVRIR) === '1' } catch { return false }
}
function ecrireADecouvrir(oui: boolean) {
  try {
    if (oui) localStorage.setItem(CLE_A_DECOUVRIR, '1')
    else localStorage.removeItem(CLE_A_DECOUVRIR)
  } catch { /* stockage indisponible : l'état vaut pour ce lancement seulement */ }
}

const etat = $state<{ formule: Formule | undefined; aDecouvrir: boolean }>({ formule: formuleEnCours(), aDecouvrir: lireADecouvrir() })

export const abonnement = {
  get actif() { return etat.formule !== undefined },
  /** Formule choisie, ou undefined en Gratuit. */
  get formule() { return etat.formule },
  /** La nouvelle barre de l'accueil n'a pas encore été montrée : elle se découvre au prochain passage sur l'accueil. */
  get aDecouvrir() { return etat.aDecouvrir },
}

/** L'abonnement commence, ou change de formule. La découverte de la barre n'est rejouée que si l'on n'était pas déjà abonné. */
export function activerPlus(formule: Formule): void {
  const nouveau = !etat.formule
  etat.formule = formule
  definirFormule(formule)
  if (!nouveau) return
  etat.aDecouvrir = true
  ecrireADecouvrir(true)
}
export function barreDecouverte(): void {
  etat.aDecouvrir = false
  ecrireADecouvrir(false)
}
export function arreterPlus(): void {
  etat.formule = undefined
  definirFormule(undefined)
  barreDecouverte()
}
