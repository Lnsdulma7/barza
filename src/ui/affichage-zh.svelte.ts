// Réglages d'affichage du chinois (choix de Léo, 2027-01-01) : pinyin sous les caractères, tons en couleur.
// Gardés dans le stockage local de l'appareil (pas dans la sauvegarde : un réglage d'écran, pas de la progression).
const CLE = 'barza.affichage-zh'

function lire(): { pinyin: boolean; couleurs: boolean } {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(CLE) ?? 'null')
    if (v && typeof v.pinyin === 'boolean' && typeof v.couleurs === 'boolean') return v
  } catch { /* stockage indisponible */ }
  // Au départ : pinyin et couleurs visibles, le temps d'apprendre les tons.
  return { pinyin: true, couleurs: true }
}

export const affichageZh = $state(lire())

/** Change un réglage et le garde sur l'appareil. */
export function reglerAffichageZh(cle: 'pinyin' | 'couleurs', valeur: boolean) {
  affichageZh[cle] = valeur
  try { globalThis.localStorage?.setItem(CLE, JSON.stringify({ pinyin: affichageZh.pinyin, couleurs: affichageZh.couleurs })) } catch { /* stockage indisponible */ }
}
