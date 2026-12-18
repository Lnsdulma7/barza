// Coordination des pages plein écran d'incitation (pages cœur, suggestions) : une seule à la fois, la page cœur passe avant la suggestion.
export const incitation = $state<{ coeur: boolean; suggestion: boolean }>({ coeur: false, suggestion: false })
/** Une page cœur vient d'être fermée avec « Plus tard » : la suggestion peut suivre. */
export const COEUR_FERMEE = 'barza:coeurpage-fermee'
