// Page affichée pendant la recopie des mots (mise à jour ou changement de langue d'interface) : ui/Preparation.svelte.
export const preparation = {
  titre: 'Je prépare tes mots…',
  texte: 'Tes mots se rangent sur ton téléphone, une seule fois après une mise à jour. Ta progression ne bouge pas.',
} as const

export type PreparationTraduit = Record<keyof typeof preparation, string>
