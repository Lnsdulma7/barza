// Retour des pages Mémo et Leçon (demande de Léo, 2027-01-02) : on revient là d'où l'on vient.
// « history.back() » plutôt qu'un lien : le retour du téléphone et la flèche font alors la même chose.
import { previousScreen } from './router.svelte'

/** Flèche du haut : revient à l'écran précédent s'il fait partie de ceux attendus, sinon suit le lien (repli). */
export function retourVers(attendus: RegExp) {
  return (e: MouseEvent) => {
    if (!attendus.test(previousScreen())) return
    e.preventDefault()
    history.back()
  }
}
