// Réglages d'affichage du japonais (choix de Léo, 2026-12-31) : furigana au-dessus des kanji, romaji sous le texte.
// Gardés dans le stockage local de l'appareil (pas dans la sauvegarde : un réglage d'écran, pas de la progression).
const CLE = 'barza.affichage-ja'

function lire(): { furigana: boolean; romaji: boolean } {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(CLE) ?? 'null')
    if (v && typeof v.furigana === 'boolean' && typeof v.romaji === 'boolean') return v
  } catch { /* stockage indisponible */ }
  // Au départ : furigana et romaji visibles, le temps d'apprendre les kana.
  return { furigana: true, romaji: true }
}

export const affichageJa = $state(lire())

/** Change un réglage et le garde sur l'appareil. */
export function reglerAffichageJa(cle: 'furigana' | 'romaji', valeur: boolean) {
  affichageJa[cle] = valeur
  try { globalThis.localStorage?.setItem(CLE, JSON.stringify({ furigana: affichageJa.furigana, romaji: affichageJa.romaji })) } catch { /* stockage indisponible */ }
}
