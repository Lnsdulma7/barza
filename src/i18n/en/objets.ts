// Usable items: chest, exercise item bar, “Spice up” window, hourglass.
export const coffre = {
  // Label and origin of a chest, rebuilt when displayed (ChestRef.meta).
  ref: {
    label: { boss: '{ville} chest', etape: '{ville} chest', serie: 'Streak chest', jour: 'Chest of the day', fete: 'Holiday chest' },
    origin: {
      boss: 'Won against {boss}',
      etape: '{ville} stage reached',
      serie: { one: '{n}-day streak', other: '{n}-day streak' },
      jour: 'Streak day {n}',
      fete: '{fete} completed',
    },
  },
  fermer: 'Close',
  parDefaut: 'Chest',
  titreOuvert: 'In the chest',
  titreBoss: 'The dragon’s chest',
  titreFete: 'The holiday chest',
  titre: 'A chest for you',
  super: 'Great!',
  ouvrir: 'Open the chest',
  plusTard: 'Keep it for later',
  dejaOuvert: 'Chest already opened',
  dejaOuvertSub: 'What it held is in your bag.',
  voirSac: 'See the bag',
}

export const objetsBarre = {
  barre: 'Items',
  lanterne: 'Lantern ({n}): a hint',
  bouclierLeve: 'Shield raised',
  bouclier: 'Raise the shield ({n})',
  ferArme: 'Horseshoe ({n}): armed',
  ferArmer: 'Horseshoe ({n}): arm it',
  epee: 'Sword ({n}): skip this question',
  fermer: 'Close',
  utiliser: 'Use',
  pimenteAria: 'Spiced-up exercise: +{n}% XP',
  pimenter: 'Spice up the exercise',
  pimenterCourt: 'Spice up',
  boost: '+{n}%',
  hintBouclier: 'Shield raised',
  hintFer: 'Horseshoe armed',
  hintLanterne: 'Lantern lit',
}

export const pimenter = {
  titre: 'Spice up the exercise',
  sous: 'Harder, more XP on every correct answer.',
  aucun: 'none',
  plafond: 'Total bonus (cap +100%)',
  bonusXp: '+{pct}% XP',
  go: 'Spice up: {noms}',
  choisis: 'Choose an item',
  pas: 'Not this time',
  nomSablier: 'hourglass',
  nomArdei: 'ardei iute',
  nomPimenton: 'pimentón tin',
  nomMoutarde: 'mustard pot',
  nomRaifort: 'horseradish jar',
  nomSbiten: 'cup of sbiten',
  nomCwikla: 'jar of ćwikła',
  nomAil: 'jar of pickled garlic',
  nomAchari: 'achari ya embe',
  nomYuzukosho: 'jar of yuzu koshō',
  nomLajiaoyou: 'chili oil',
  nomGochujang: 'jar of gochujang',
  nomTyrokafteri: 'jar of tyrokafteri',
  nomHuile: 'chili oil',
  nomClochette: 'little bell',
  nomAiguille: 'needle',
  nomMiroir: 'mirror',
}

export const sablier = {
  aria: { one: '{n} second left', other: '{n} seconds left' },
  secs: '{n} s',
}
