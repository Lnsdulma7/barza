// Éclat de papier sur le bandeau de verdict (choix de Léo, 2026-12-22).
// Il ne se joue QUE sur un « juste » simple : jamais sur presque, faux ou abandon,
// ni sur « excellent », qui lance déjà ses propres confettis à partir de cinq bonnes réponses d'affilée.

/**
 * `true` si ce verdict mérite l'éclat.
 * @param ton ton du bandeau : `title.tone` quand il existe, sinon le verdict brut.
 * @param presque vrai quand l'écran compte la réponse comme juste tout en signalant un « presque »
 *   (diacritiques oubliés, tableau de conjugaison rempli sans les signes) : pas d'éclat non plus.
 */
export function eclatPourTon(ton: string | undefined, presque = false): boolean {
  return ton === 'juste' && !presque
}
