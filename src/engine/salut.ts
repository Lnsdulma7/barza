// Écran d'ouverture « Le pli » : salut selon l'heure locale et durées.
export type Salut = 'salutMatin' | 'salutJour' | 'salutSoir'

/** Quel salut dire à cette heure ; le texte vient de `phrase()` (langue apprise) et du catalogue (traduction). */
export function salut(heure: number): Salut {
  if (heure >= 5 && heure < 11) return 'salutMatin'
  if (heure >= 11 && heure < 18) return 'salutJour'
  return 'salutSoir'
}

/** Instant où la feuille pliée devient Barza (ms). */
export const ECLOSION = 1150

/** Durée de l'animation (ms), ou écran fixe plus court si les animations sont réduites. */
export function dureeOuverture(reduire: boolean): number {
  return reduire ? 600 : 2400
}
