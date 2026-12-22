// Éclat de papier sur le bandeau de verdict (choix de Léo, 2026-12-22).
// Il ne se joue QUE sur un « juste » simple : jamais sur presque, faux, abandon,
// ni sur « excellent », qui lance déjà ses propres confettis à partir de cinq bonnes réponses d'affilée.

/** Classes du bandeau qui disent « ce n'est pas un juste simple » (voir .feedback et .panel dans app.css). */
export const PAS_UN_JUSTE = ['presque', 'mid', 'faux', 'bad', 'excellent', 'abandon'] as const

/** `true` si ces classes décrivent un bandeau « juste » simple, donc éligible à l'éclat. */
export function eclatPourClasses(classes: Iterable<string>): boolean {
  const set = new Set(classes)
  return !PAS_UN_JUSTE.some((c) => set.has(c))
}
