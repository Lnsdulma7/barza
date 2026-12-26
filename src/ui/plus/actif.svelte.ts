// L'abonnement Plus est-il en cours ? Gardé sur l'appareil. Tant que la vente est fermée, seul l'aperçu du parcours l'allume,
// et seul l'affichage change. À l'ouverture de la vente, la réponse viendra du store (voir acheter() dans engine/abonnement.ts).
import { PLUS_OUVERT, PLUS_PARCOURS_ACCESSIBLE } from '../../engine/offre'

// Clé à part pour l'aperçu : quand la vente ouvrira, un ancien aperçu ne comptera pas comme un abonnement.
const CLE_ACTIF = PLUS_OUVERT ? 'storklang.plus.actif' : 'storklang.plus.apercu'
const CLE_A_DECOUVRIR = 'storklang.plus.adecouvrir'

function lire(cle: string): boolean {
  try { return localStorage.getItem(cle) === '1' } catch { return false }
}
function ecrire(cle: string, oui: boolean) {
  try {
    if (oui) localStorage.setItem(cle, '1')
    else localStorage.removeItem(cle)
  } catch { /* stockage indisponible : l'état vaut pour ce lancement seulement */ }
}

export const abonnement = $state({
  actif: PLUS_PARCOURS_ACCESSIBLE && lire(CLE_ACTIF),
  /** La nouvelle barre de l'accueil n'a pas encore été montrée : elle se découvre au prochain passage sur l'accueil. */
  aDecouvrir: lire(CLE_A_DECOUVRIR),
})

/** L'abonnement commence. La découverte de la barre n'est rejouée que si l'on n'était pas déjà abonné. */
export function activerPlus(): void {
  if (abonnement.actif) return
  abonnement.actif = true
  ecrire(CLE_ACTIF, true)
  abonnement.aDecouvrir = true
  ecrire(CLE_A_DECOUVRIR, true)
}
export function barreDecouverte(): void {
  abonnement.aDecouvrir = false
  ecrire(CLE_A_DECOUVRIR, false)
}
export function arreterPlus(): void {
  abonnement.actif = false
  ecrire(CLE_ACTIF, false)
  barreDecouverte()
}
