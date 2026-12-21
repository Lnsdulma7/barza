// Salle des trophées (étagère de l'accueil, vitrine, montée de palier) et pages de suggestion (défi d'allié).
// (trophees/Etagere.svelte, TropheeGagne.svelte, Vitrine.svelte, suggestions/SuggestionPages.svelte)
// Noms des trophées, familles, paliers (PALIER_FR), défis (DEFI) et raisons (signal.why) : au moteur.
export const etagere = {
  titre: 'Salle des trophées',
  nb: { one: '{n} trophée', other: '{n} trophées' },
  sur: 'sur {n}',
  palier: '{nom} :',
  prochain: 'Prochain : {nom} en {palier}',
  manqueParfait: 'il manque une victoire sans faute',
  victoires: { one: '{n} victoire sur {seuil}', other: '{n} victoires sur {seuil}' },
  premiere: 'Bats un boss ou gagne un jeu pour ta première médaille.',
} as const

export const tropheeGagne = {
  nouveau: 'Nouveau trophée !',
  enPalier: 'Trophée en {palier} !',
  victoires: { one: '{n} victoire', other: '{n} victoires' },
  aussi: 'Aussi : {nom}, {palier}',
} as const

export const vitrine = {
  titre: 'Salle des trophées',
  sur: 'sur {n}',
  gagnes: 'trophées gagnés',
  cellAria: '{nom}, {palier}',
  victoires: { one: '{n} victoire', other: '{n} victoires' },
  superBoss: 'Super boss de {ville}',
  boss: 'Boss et mini boss',
  jeu: 'Jeu du jour',
  bonus: 'Jeu bonus',
  spe: 'Trophée spécial',
  info: '{qty} · première le {date}',
  infoParfait: '{qty} · dont sans faute · première le {date}',
  pasGagne: 'Pas encore gagné',
  retrouver: 'Retrouver Cocostârc',
  dontUn: 'dont 1 sans faute',
  obtenu: 'obtenu ✓',
  manqueParfait: 'manque le sans faute',
  regle: 'Une victoire comptée par jour. Une défaite ne fait jamais perdre de palier.',
  fermer: 'Fermer',
} as const

export const suggestionPages = {
  aria: 'Défi du jour : {cat}',
  ruban: 'DÉFI DU JOUR',
  qui: '{nom} te lance un défi · {cat}',
  pourquoi: 'Pourquoi : {why}',
  relever: 'Relever le défi',
  plusTard: 'Plus tard',
  position: 'Suggestion {rang} sur {sur}',
} as const
