// Pages de célébration : série du jour, objectif atteint, coffre animé, butin, fil de la semaine.
// (celebration/Celebration.svelte, ChestStage.svelte, LootList.svelte, Trail.svelte)
// Messages de série (serieMessage) et libellés des jours (libelleJour) : au moteur (engine/celebration.ts).
export const celebration = {
  ariaObjectif: 'Objectif du jour atteint',
  ariaCoffre: 'Coffre du jour',
  ariaSerie: 'Série du jour',
  serieJours: { one: '{n} jour de série', other: '{n} jours de série' },
  jourSerie: { one: 'jour de série', other: 'jours de série' },
  objectifAussi: 'Objectif du jour atteint aussi',
  objectifAussiSuite: '{xp} XP, +{lei} lei',
  ouvrirJour: 'Ouvrir mon coffre du jour',
  ouvrirSerie: 'Ouvrir mon grand coffre de série',
  continuer: 'Continuer',
  kickCoffre: 'COFFRE {n} SUR 5',
  kickGrand: 'GRAND COFFRE DE SÉRIE',
  recompense: 'Ta récompense t’attend',
  dansCoffre: 'Dans le coffre',
  kickObjectif: 'OBJECTIF DU JOUR',
  objectifAtteint: 'Objectif atteint',
  xp: 'XP',
  objectifAria: 'Objectif du jour',
  lei: '+{n} lei',
} as const

export const chestStage = {
  ouvrir: 'Ouvrir le coffre',
} as const

export const lootList = {
  range: 'Rangé dans le sac.',
  lei: '+{n} lei',
  boutique: 'Pour la boutique',
  accessoire: 'Accessoire : {nom}',
  vestiaire: 'À porter dans le vestiaire.',
  gel: 'Gel de série',
  gelRange: 'Rangé en réserve : il protège ta série un jour manqué.',
} as const

export const trail = {
  aria: 'Les coffres de la semaine',
  auj: 'Auj.',
  demain: 'Demain',
  jour: 'Jour {n}',
  rare: 'rare sûr',
  grand: 'grand',
} as const
