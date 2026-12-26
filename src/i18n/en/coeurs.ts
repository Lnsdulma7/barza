// Hearts: “+2 hearts” page, hearts row, loss, end of exercise, item bag, “No more hearts” and recovery quiz.
export const coeurPages = {
  aria: '{kind}: {titre}, +2 hearts',
  plusQue: { one: 'Only {n} heart left', other: 'Only {n} hearts left' },
  kicker: '{kind} · {titre} ·',
  avec: 'With {hote}, you review {apprend}.',
  jouer: 'Play',
  plusTard: 'Later',
  jeuDuJour: 'Game of the day',
  vulpita: 'Vulpita',
  vendange: {
    titre: 'Grape harvest',
    ro: 'Hai la cules! Doar cuvintele neutre.',
    fr: 'Come and harvest! Only the neuter words.',
    apprend: 'the gender of nouns, in the vineyard',
  },
  marche: {
    titre: 'Market',
    ro: 'Hai la piață cu mine!',
    fr: 'Come to the market with me!',
    apprend: 'prices in lei, spelled out in words',
  },
}

export const coeursLigne = {
  aria: { one: '{n} heart out of {base}', other: '{n} hearts out of {base}' },
}

export const coeursFin = {
  titre: 'Hearts',
  rendus: { one: '{n} returned: 75% correct or more', other: '{n} returned: 75% correct or more' },
  perdus: { one: '{n} lost', other: '{n} lost' },
  aucunPerdu: 'none lost',
  prochain: '+1 at {heure}',
}

export const perteCoeur = {
  reste: { one: 'You have {n} heart left.', other: 'You have {n} hearts left.' },
  plus: 'No more hearts.',
}

export const sac = {
  titre: 'Hearts and items',
  bonus: '{n} hearts, bonuses included',
  surBase: '{n} of {base}',
  prochain: '+1 at {heure}',
  essais: {
    one: '{n} recovery try today',
    other: '{n} recovery tries today',
  },
  bue: { one: '{nom} drunk: {n} heart.', other: '{nom} drunk: {n} hearts.' },
  pasOuvert: '{origine}. Not opened yet.',
  ouvrir: 'Open',
  skins: 'Holiday skins',
  pourObjet: 'for {objet} · {n} of {total}',
  appliquer: 'Apply',
  rare: 'Rare',
  skinDeFete: ' · holiday skin',
  pips: {
    one: '{n} use out of {total} before the skin joins the album',
    other: '{n} uses out of {total} before the skin joins the album',
  },
  boire: 'Drink',
  album: 'Holiday album',
  albumSous: 'The skins worn to the end, and those still to earn.',
}

export const plusDeCoeurs = {
  jeuVulpita: 'Play with Vulpita · +{n} hearts',
  gardee: {
    quiz: 'Your quiz is saved at question {n}. Win back hearts to finish it.',
    rappel: 'Your refresher is saved at question {n}. Win back hearts to finish it.',
    lecon: 'Your lesson is saved at question {n}. Win back hearts to finish it.',
  },
  continuer: 'Win back hearts to continue.',
  titre: 'No more hearts',
  quiz: 'Recovery quiz',
  regles: '{questions} questions drawn from your frequent mistakes. Allowed mistakes: {fautes}. Passed: +{gain} hearts.',
  essai: 'Only one try per day',
  plume: 'Use a feather · +{n}',
  lancer: 'Start the recovery',
  plumes: {
    one: 'You have {n} resurrection feather. It replaces the recovery quiz.',
    other: 'You have {n} resurrection feathers. One replaces the recovery quiz.',
  },
  quitterGarder: 'Quit and keep my place',
  quitter: 'Quit',
  recuperation: 'Recovery',
  tiree: {
    one: 'Drawn from your mistake log (missed {n} time)',
    other: 'Drawn from your mistake log (missed {n} times)',
  },
  dejaVu: 'A word you have already seen',
  fauteUtilisee: 'Allowed mistake used',
  reponse: 'Answer:',
  deuxiemeFaute: 'Second mistake: the recovery stops here.',
  fautePermise: 'That was your allowed mistake.',
  encore: { one: '{n} more question.', other: '{n} more questions.' },
  derniere: 'That was the last one.',
  continuerBtn: 'Continue',
  surN: '{n} of {total}',
  surNSansFaute: '{n} of {total} · no mistakes',
  regagnes: 'Hearts won back',
  repasses: 'Your weak spots have just been reviewed. A missed answer goes straight back into your reviews.',
  reprendreQ: 'Resume · question {n}',
  reprendre: 'Resume',
  pause: 'Exercises paused',
  repriseA: 'Back at {heure}',
  repriseBientot: 'Back soon',
  rechargeAuto: '+1 heart every {h} h',
  pause1: 'Today’s recovery quiz has been used.',
  pause2: 'Your “To review” reviews, lesson reading and My cards stay open.',
}
