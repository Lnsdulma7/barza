// Réglage d'affichage du coréen (choix de Léo, 2027-01-01) : romanisation sous le hangeul, masquable.
// Gardé dans le stockage local de l'appareil (pas dans la sauvegarde : un réglage d'écran, pas de la progression).
const CLE = 'barza.affichage-ko'

function lire(): { romanisation: boolean } {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(CLE) ?? 'null')
    if (v && typeof v.romanisation === 'boolean') return v
  } catch { /* stockage indisponible */ }
  // Au départ : romanisation visible, le temps d'apprendre le hangeul.
  return { romanisation: true }
}

export const affichageKo = $state(lire())

/** Change le réglage et le garde sur l'appareil. */
export function reglerAffichageKo(valeur: boolean) {
  affichageKo.romanisation = valeur
  try { globalThis.localStorage?.setItem(CLE, JSON.stringify({ romanisation: valeur })) } catch { /* stockage indisponible */ }
}
