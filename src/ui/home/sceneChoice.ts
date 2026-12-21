// Choix de la scène de l'accueil : une nouvelle à chaque ouverture de l'app (ce module est chargé une fois par lancement),
// et aussi quand l'app revient au premier plan après une longue absence. La dernière scène montrée est retenue sur le téléphone
// pour passer à la suivante (jamais deux fois de suite la même quand plusieurs scènes sont valables).
import type { Moment } from '../../engine/moment'
import type { Saison } from '../../engine/saison'
import { sceneSuivante, scenesValables, type SceneId } from '../../engine/scene-rotation'

const CLE = 'barza.sceneDerniere'
/** Au-delà de cette absence (app en arrière-plan), le retour compte comme une nouvelle ouverture. */
export const ABSENCE_MS = 10 * 60_000

let courante: SceneId | null = null

function lire(): string | null {
  try { return localStorage.getItem(CLE) } catch { return null }
}
function retenir(id: SceneId) {
  courante = id
  try { localStorage.setItem(CLE, id) } catch { /* stockage indisponible : la rotation repart du début */ }
}

/**
 * Scène à afficher. Au premier appel du lancement (ou avec `nouvelleOuverture`), passe à la suivante.
 * Ensuite garde la même, tant qu'elle reste valable pour la saison et le moment (sinon passe à la suivante).
 */
export function sceneCourante(s: Saison, m: Moment, nouvelleOuverture = false): SceneId {
  if (courante && !nouvelleOuverture && scenesValables(s, m).includes(courante)) return courante
  const id = sceneSuivante(s, m, courante ?? lire())
  retenir(id)
  return id
}
