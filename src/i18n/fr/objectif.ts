// Scène « Objectif du jour atteint » (ui/celebration/objectif/) : la bulle de Barza, puis l'XP du jour.
export const objectif = {
  bulle: 'Objectif atteint\u00a0!',
  jour: 'Objectif du jour\u00a0: {n}\u00a0XP',
  serie: 'série validée',
  xp: 'XP',
  gain: '+{n} lei',
  continuer: 'Continuer',
} as const

/** Traduction préparée pour une langue dont l'interface n'est pas encore ouverte. */
export type ObjectifTraduit = Record<keyof typeof objectif, string>
