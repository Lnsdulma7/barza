// Engine messages (1/n): correction titles, quiz types and prompts, themes, day-thread labels, item protections.
export const praise = {
  juste1: 'Correct!',
  juste2: 'Bravo!',
  juste3: 'Well done!',
  juste4: 'Exactly!',
  juste5: 'That’s it!',
  juste6: 'Very good!',
  juste7: 'Perfect!',
  bine: 'Bine!',
  foarteBine: 'Foarte bine!',
  presque1: 'Almost right',
  presque2: 'Off by one accent',
  presque3: 'Right, except the accents',
  rate1: 'Not quite',
  rate2: 'Not yet',
  rate3: 'Not this time',
  rate4: 'Missed, it will come',
  rate5: 'We’ll come back to it',
  rate6: 'Almost… but no',
  abandon1: 'Here is the answer',
  abandon2: 'Remember this one',
  abandon3: 'Let’s learn it now',
  excellent: 'Excellent!',
}

export const quizTypes = {
  qcmRec: 'Multiple choice Romanian → English',
  qcmProd: 'Multiple choice English → Romanian',
  taper: 'Typed translation',
  trous: 'Fill in the blank',
  ordre: 'Words in order',
  consigneExpression: 'What does this expression mean?',
  consigneMot: 'What does this word mean?',
  consigneRoumain: 'How do you say it in Romanian?',
  consigneTaper: 'Translate into Romanian',
  consigneTrous: 'Complete the sentence',
  consigneOrdre: 'Put the words in order',
}

export const themes = {
  famille: 'Family',
  politesse: 'Politeness',
  repas: 'Meals',
  marche: 'At the market',
  transport: 'Transport',
  travail: 'Work',
  sport: 'Sport',
  sante: 'Health',
  quotidien: 'Daily life',
  pointsFaibles: 'My weak spots',
}

export const filJoursMoteur = {
  dimanche: 'Sunday',
  lundi: 'Monday',
  mardi: 'Tuesday',
  mercredi: 'Wednesday',
  jeudi: 'Thursday',
  vendredi: 'Friday',
  samedi: 'Saturday',
  aujourdhui: 'today',
  aValider: 'to complete',
  validee: 'streak completed',
  gel: 'saved by a freeze',
  pasDeSerie: 'no streak',
  jourEtat: '{jour}, {etat}',
  serieDemain: 'Your streak starts today. Tomorrow, we aim for day 2.',
  serieSuite: '{n} days in a row. Tomorrow, we aim for day {suivant}.',
}

export const objetsMoteur = {
  tempsEcoule: 'Time’s up: it counts as a mistake.',
  bouclier: 'The shield protects you: no heart lost.',
  lanterne: 'Lantern: no heart lost on this question.',
  fer: 'Mistake cancelled by the horseshoe: no heart lost. The card still goes back to review.',
}
