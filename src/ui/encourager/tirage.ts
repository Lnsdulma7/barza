// Quelle scène d'encouragement montrer : ordre gardé sur le téléphone, pour que la boucle continue d'une étape et d'un jour à l'autre.
import { tirerScene, type SceneEncouragement } from '../../engine/encouragement'

const CLE = 'barza.encouragements'

export function sceneSuivante(): SceneEncouragement {
  let suite: unknown
  try { suite = JSON.parse(localStorage.getItem(CLE) ?? 'null') } catch { /* illisible : on repart d'un tirage neuf */ }
  const tirage = tirerScene(suite, Math.random)
  try { localStorage.setItem(CLE, JSON.stringify(tirage.suite)) } catch { /* stockage indisponible : simple hasard */ }
  return tirage.scene
}
