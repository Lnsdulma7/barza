// Achievements, end-of-exercise badges, ghost (records) and mărțișor.
export const succes = {
  titre: 'Achievements',
  badges: { one: '{n} badge out of {total}', other: '{n} badges out of {total}' },
  detail: '16 achievements × bronze, silver, gold · 10, 25 or 50 lei each · {lei} lei earned',
  progression: '{v} / {next} {mesure}',
  termine: 'Done · {v} {mesure}',
  auNiveau: 'At {niveau} level: {accessoire}',
  calcul: 'Calculating achievements…',
  badgeAlt: '{nom} badge',
  encore: '{v} / {next} {mesure} · {reste} more for {niveau}',
  niveauSeuil: '{niveau} · {seuil} {mesure}',
  pourBarza: '+ {nom} for Barza',
  obtenu: 'Earned on {date}',
  sansXp: 'Achievements earn no XP: they count what you know, not the time spent.',
  fermer: 'Close',
  lei: '+{n} lei',
}

export const badgesFin = {
  nouveau: 'New badge',
  alt: '{nom} badge, {niveau}',
  titre: '{nom} · {niveau}',
  seuil: '{n} {mesure}',
  nouvelAccessoire: 'New accessory, put in the wardrobe.',
  portee: 'Worn by Barza',
  porter: 'Wear it now',
}

export const duelFin = {
  battu: 'Ghost beaten!',
  tient: 'The record still stands',
  nouveauRecord: 'New record: the ghost will replay this one next time.',
  devant: {
    one: 'You were ahead until question {until}. {n} point left to beat it.',
    other: 'You were ahead until question {until}. {n} points left to beat it.',
  },
  reste: {
    one: '{n} point left to beat your record from {date}.',
    other: '{n} points left to beat your record from {date}.',
  },
  aujourdhui: 'Today',
  contre: 'versus',
  fantome: 'Ghost (record)',
  parQuestion: 'Question by question',
  stripAria: {
    one: '{n} question out of {total} ahead or tied',
    other: '{n} questions out of {total} ahead or tied',
  },
  legende: 'Ochre: you were ahead or tied · blue-grey: the ghost was leading.',
}

export const fantomeChip = {
  aria: 'Ghost challenge: you {me}, ghost {gh}, {etat}',
  duel: 'You {me} · ghost {gh} · {etat}',
  record: 'Ghost: your record {score}',
}

export const records = {
  titre: 'My records',
  intro: 'Each record becomes your ghost on that exercise type (8 questions or more). Reviews have no ghost: no timer.',
  quiz: 'Quiz',
  grammaire: 'Grammar lessons and recalls',
  conjugaison: 'Conjugations',
  le: 'on {date} · {n} questions',
  aucun: 'No record yet',
  sprint: 'Conjugation sprint',
  sprintSous: 'correct answers in 60 s',
}

export const martisor = {
  aria: 'A mărțișor for Barza',
  kicker: '1 March · Mărțișor',
  titre: 'A mărțișor for Barza',
  voeux: '„La mulți ani de Mărțișor!”',
  texte: 'The red and white cord celebrates the arrival of spring. It is given on 1 March and worn all month.',
  porter: 'Wear it this month',
  plusTard: 'Later',
}
