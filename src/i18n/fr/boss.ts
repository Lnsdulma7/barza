// Boss d'Apprendre et super boss : présentation, dialogue de défi, fin de combat.
// (boss/BossIntro.svelte, SuperBossIntro.svelte, DefiDialogue.svelte, BossFin.svelte)
export const bossFin = {
  vaincuAlt: '{nom}, vaincu',
  moqueurAlt: '{nom}, moqueur',
  kickerVaincu: 'Boss vaincu · {etape}',
  kicker: 'Boss · {etape}',
  sIncline: '{nom} s’incline !',
  gagne: '{nom} gagne cette manche',
  butin: 'Butin',
  coffre: 'Coffre de {etape}',
  premiereVictoire: 'Première victoire contre {nom}',
  leiBonus: '+{lei} lei',
  bonusBoss: 'Bonus de boss, une fois',
  lache: '{nom} l’a lâché. Rangé dans ton sac.',
  pasObjet: 'Pas d’objet cette fois (1 chance sur 3, une fois par jour). La victoire compte quand même pour ta note et ton XP.',
  aRetenir: 'À retenir',
  repartent: 'Tes erreurs repartent dans les révisions. Retente quand tu veux, avec au moins 1 cœur.',
  ouvrirCoffre: 'Ouvrir le coffre',
  plusTard: 'Plus tard (il t’attend dans le sac)',
  continuer: 'Continuer',
  rejouer: 'Rejouer',
  retenter: 'Retenter',
  revoir: 'Revoir les leçons',
} as const

export const bossIntro = {
  fermer: 'Fermer',
  kicker: 'Boss de {etape}',
  lecons: 'Leçons',
  epreuve: 'Épreuve',
  questions: 'Jusqu’à {n} questions mélangées',
  gagner: 'Pour gagner',
  coups: 'Briser {ecus} écus, puis lui retirer {vies} vies',
  erreur: 'Les écus',
  erreurs: 'Seule une réponse juste en brise un',
  coeurs: 'Tes cœurs',
  uneErreur: 'une erreur = un cœur · à 0 cœur, c’est perdu',
  premiere: '1re victoire',
  coffreDeja: 'Coffre déjà gagné',
  coffre40: 'Coffre · 40 lei',
  noteVaincu: 'Déjà vaincu : chaque nouvelle victoire a 1 chance sur 3 de lâcher un objet bonus (une fois par jour).',
  noteNeuf: 'Ensuite, chaque victoire a 1 chance sur 3 de lâcher un objet bonus (une fois par jour et par boss).',
  unCoeur: 'Il te faut au moins 1 cœur',
  affronter: 'Affronter {nom}',
  revoirD: 'Revoir les leçons d’abord',
  kickerDefi: 'Boss d’Apprendre · {etape}',
} as const

export const defiDialogue = {
  aria: 'Défi de {nom}',
  passer: 'Passer ›',
  ecouter: 'Écouter',
  auCombat: 'Au combat !',
} as const

export const superBossIntro = {
  fermer: 'Fermer',
  kicker: 'Super boss · {etape}',
  garde: 'Il garde : {lieu}',
  epreuve: 'Épreuve',
  questions: 'Jusqu’à {n} questions mélangées',
  gagner: 'Pour gagner',
  coups: 'Briser {ecus} écus, puis lui retirer {vies} vies',
  erreur: 'Les écus',
  erreurs: 'Seule une réponse juste en brise un',
  coeurs: 'Tes cœurs',
  uneErreur: 'une erreur = un cœur · à 0 cœur, c’est perdu',
  noteVaincu: 'Revanche d’honneur : déjà vaincu, chaque victoire compte pour sa médaille (une par jour) et peut lâcher un objet bonus (1 chance sur 3).',
  noteNeuf: 'Le vaincre ouvre la ville suivante et te fait trouver un souvenir de ton frère.',
  unCoeur: 'Il te faut au moins 1 cœur',
  revanche: 'Revanche d’honneur',
  affronter: 'Affronter {nom}',
  reviser: 'Réviser d’abord',
  kickerDefi: 'Super boss · fin de {etape}',
  titre: 'Super boss · {nom}',
} as const

/** Barre de vie du boss : trois écus d'acier au bout de la barre, puis la vie (v0.124.0). */
export const bossVie = {
  vulnerable: 'Vulnérable · {n}',
  aria: 'Vie de {nom} : {n} sur {total}, écus compris',
  ariaVulnerable: 'Vie de {nom} : {n} sur {total}, plus d’écu, vulnérable',
  brise: { one: 'Écu brisé · {n} restant', other: 'Écu brisé · {n} restants' },
  tombes: 'Écus tombés : le boss est vulnérable, chaque réponse juste ou presque juste lui retire une vie.',
  vibre: 'Presque juste : l’écu vibre mais tient. Il faut une réponse parfaite pour le briser.',
} as const
