// Page affichée quelques secondes après un changement de langue d'interface (ui/Preparation.svelte).
export const preparation = {
  titre: 'Je prépare tes mots…',
  texte: 'Tes mots se rangent dans ta nouvelle langue d\u2019interface. Ta progression ne bouge pas.',
} as const

export type PreparationTraduit = Record<keyof typeof preparation, string>
