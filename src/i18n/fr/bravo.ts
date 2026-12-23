// « Bravo ! » entre le test de niveau et son résultat (bravo/Bravo.svelte).
export const bravo = {
  titre: 'Bravo\u00a0!',
  texte: 'Je vais pouvoir te préparer des leçons sur mesure et adaptées à ton profil\u00a0!',
  voir: 'Voir mon niveau',
} as const

export type BravoTraduit = Record<keyof typeof bravo, string>
