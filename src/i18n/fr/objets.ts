// Objets utilisables : coffre, barre d'objets d'un exercice, fenêtre « Pimenter », sablier.
// (objets/Coffre.svelte, ObjetsBarre.svelte, Pimenter.svelte, Sablier.svelte)
// Noms et effets des objets : au moteur (engine/objets.ts), repris dans la PR « messages du moteur ».
export const coffre = {
  fermer: 'Fermer',
  parDefaut: 'Coffre',
  titreOuvert: 'Dans le coffre',
  titreBoss: 'Le coffre du dragon',
  titreFete: 'Le coffre de fête',
  titre: 'Un coffre pour toi',
  super: 'Super !',
  ouvrir: 'Ouvrir le coffre',
  plusTard: 'Le garder pour plus tard',
  dejaOuvert: 'Coffre déjà ouvert',
  dejaOuvertSub: 'Ce qu’il contenait est rangé dans ton sac.',
  voirSac: 'Voir le sac',
} as const

export const objetsBarre = {
  barre: 'Objets',
  lanterne: 'Lanterne ({n}) : un indice',
  bouclierLeve: 'Bouclier levé',
  bouclier: 'Lever le bouclier ({n})',
  ferArme: 'Fer à cheval ({n}) : armé',
  ferArmer: 'Fer à cheval ({n}) : armer',
  epee: 'Épée ({n}) : sauter cette question',
  fermer: 'Fermer',
  utiliser: 'Utiliser',
  pimenteAria: 'Exercice pimenté : +{n} % d’XP',
  pimenter: 'Pimenter l’exercice',
  pimenterCourt: 'Pimenter',
  boost: '+{n} %',
  hintBouclier: 'Bouclier levé',
  hintFer: 'Fer armé',
  hintLanterne: 'Lanterne allumée',
} as const

export const pimenter = {
  titre: 'Pimenter l’exercice',
  sous: 'Plus dur, plus d’XP sur chaque bonne réponse.',
  aucun: 'aucun',
  plafond: 'Bonus total (plafond +100 %)',
  bonusXp: '+{pct} % XP',
  go: 'Pimenter : {noms}',
  choisis: 'Choisis un objet',
  pas: 'Pas cette fois',
  nomSablier: 'sablier',
  nomArdei: 'ardei iute',
  nomClochette: 'clochette',
  nomAiguille: 'aiguille',
  nomMiroir: 'miroir',
} as const

export const sablier = {
  aria: { one: '{n} seconde restante', other: '{n} secondes restantes' },
  secs: '{n} s',
} as const
