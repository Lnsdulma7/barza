// Daily session: steps, summary and the home “thread of the day”.
export const stepper = {
  jeu: 'Game',
  scene: 'Scene',
  comprendre: 'Understand',
  construire: 'Build',
  parler: 'Speak',
  cartes: 'Cards',
  bilan: 'Summary',
  progressAria: 'Vocabulary: {etape}',
  quitter: 'Quit the vocabulary',
  gain: '+{n} XP',
}

export const sessionJour = {
  preparation: 'Preparing the session…',
  /** Romanian words of the summary (learning content, not interface). */
  bravo: 'Bravo, {nom}!',
  bine: 'Bine, {nom}!',
  titre: 'Vocabulary finished',
  resume: {
    one: '{minutes} min · {n} correct out of {total} on the first try',
    other: '{minutes} min · {n} correct out of {total} on the first try',
  },
  motsRevus: 'words reviewed',
  nouveauxMots: 'new words',
  exercices: 'exercises',
  repliquesDites: 'lines spoken',
  aRetravailler: { one: '{n} word to work on', other: '{n} words to work on' },
  reviennent: 'They come back soon in your reviews.',
  tousDecouverts: 'You have discovered all the available words. New packs are coming soon.',
  continuer: 'Continue: grammar',
  retourAccueil: 'Back to home',
}

export const filDuJour = {
  aria: 'Daily session',
  sessionDuJour: 'Daily session',
  terminee: ' · finished',
  duree: '· ≈ 9 min',
  accomplie: 'Session complete',
  aDemain: 'See you tomorrow for the rest.',
  vocabulaire: 'Vocabulary',
  grammaire: 'Grammar and conjugation',
  grammaireCourt: 'Grammar',
  synthese: 'Wrap-up',
  leconsFaites: '{n} of {total} lessons done',
  syntheseSous: '10 questions on today’s topics',
  ctaAria: '{titre}: {sous}. Step {n} of 3.',
  vaincu: '{nom} is defeated',
  manche: '{nom} won this round',
  defie: '{nom} challenges you',
  gagneSous: '+15 lei earned. New challenge tomorrow.',
  perduSous: 'Nothing lost: try again or see you tomorrow.',
  dispoSous: '5 questions · optional ·',
  lei: '{n} lei',
  revanche: 'Rematch',
  relever: 'Take the challenge',
}

/** Short first names of the allies, as shown in the lines. */
export const alliesCourt = { andrei: 'Andrei', bunica: 'Bunica', cumatra: 'Tania', nicu: 'Nea Nicu', lilia: 'Lilia', nanas: 'Nașul' }

export const scene = {
  motDuJour: 'Word of the day · it goes into your reviews',
  dejaVu: 'Already seen',
  ecouterReplique: 'Listen to the line',
  motsDuJour: 'The {n} words of the day',
  arreter: 'Stop',
  toutEcouter: 'Listen to all',
  cacherFr: 'Hide English',
  voirFr: 'Show in English',
  sEntrainer: 'Let’s practise',
}

export const devine = {
  titre: 'Guess before you see',
  consigne: 'What does it mean? Take a guess, nothing is graded.',
  mot: 'Word {n} of {total}',
  aria: 'Your guess',
  voir: 'See the answer',
  jeNeSais: 'I don’t know',
  tuAsEcrit: 'You wrote: “{reponse}”',
  suivant: 'Next word',
  versScene: 'See the scene',
} as const

export const ecouterScene = {
  consigne: 'Listen to the scene without the text',
  indice: '{lieu}',
  enCours: 'The allies are talking…',
  reecouter: 'Listen again',
  afficher: 'Show the text',
  nePeuxPas: 'I can’t listen',
}

export const parler = {
  consigne: 'Repeat with {nom}',
  phrase: 'Sentence {n} of {total}',
  ecouterModele: 'Listen to the model',
  arreterModele: 'Stop',
  dire: 'Listen, then say the sentence out loud.',
  enregistrer: 'Record my voice',
  arreterRec: 'Stop recording',
  enCours: 'Recording · {n} s',
  reecouterMoi: 'Listen to my voice',
  arreterMoi: 'Stop',
  reessayerMicro: 'Try the microphone again',
  sansMicro: 'Say the sentence out loud, then rate yourself.',
  evalTitre: 'How was it?',
  aRefaire: 'Redo',
  presque: 'Almost',
  bienDit: 'Well said',
  suivante: 'Next sentence',
  terminer: 'Finish',
  nePeuxPas: 'I can’t speak',
  note: 'Your voice stays on this phone and is not kept. The rating is yours: there is no automatic grade.',
  micRefuse: 'Microphone refused: allow it in the site settings (Chrome padlock), or say the sentence without recording.',
  micAbsent: 'No microphone available here: say the sentence out loud, without recording.',
  micPasDemarre: 'The microphone didn’t start: say the sentence out loud, without recording.',
}

export const exercices = {
  comprends: 'What does this line mean?',
  ecris: 'Write in {cible}',
  ecoutEcris: 'Listen and write',
  tape: 'Type your answer',
  nePeuxEcouter: 'I can’t listen',
  presque: 'Correct, but watch the diacritics (ă, â, î, ș, ț).',
  voirScene: 'See the scene',
  cacherScene: 'Hide the scene',
  ecouteEt: 'Listen to {nom} and choose',
  ecouteChoisis: 'Listen and choose',
  commentDit: 'How do you say it in {cible}?',
  associe: 'Match the pairs',
  complete: 'Complete the line',
  remets: 'Put in order',
  ecouter: 'Listen',
  lent: 'slow',
  lentAria: 'Listen slowly',
  toucheOrdre: 'Tap the words in order.',
  propositions: 'Choices',
  toutesTrouvees: 'All found',
  reponse: 'Answer:',
  ratesReviennent: 'Missed words will come back soon in your reviews.',
  continuer: 'Continue',
  valider: 'Check',
}

export const jeuTrous = {
  barza: 'Barza',
  propositions: 'Choices',
  presque: 'Almost: read the sentence again.',
  commentDit: 'How do you say “{mot}”?',
  continuer: 'Continue',
}

export const jeuVendange = {
  pasMur: 'Not ripe: listen to the word again, this bunch will come back.',
  ecouterMot: 'Listen to the word',
  panierPlein: 'Basket full: {n} bunches.',
  continuer: 'Continue',
  indiceEcoute: 'Listen to the word, then tap the bunch with its translation.',
  indiceLis: 'Read the word, then tap the bunch with its translation.',
}

export const feteFin = {
  etape: 'Step {n}',
  bravo: 'Well done {nom}, that’s in the bag for today.',
  facultatif: 'Optional ·',
  leiAGagner: '{n} lei to earn',
  pourquoiTitre: '5 questions on your words of the day.',
  pourquoi: 'Meeting them once more today helps you keep them.',
  plusTard: 'Later',
  attendra: 'It will wait for you on the home screen',
}

/** A grammar or conjugation “step” (Today › Learn). */
export const marche = {
  etapeAria: 'Step: {etape}',
  regarder: 'Watch', avecAide: 'With help', toutSeul: 'On your own', autrement: 'Another way', bravo: 'Well done',
  voir: 'See', aide: 'Helped', seul: 'Alone', varier: 'Vary',
  ordre: 'Put in order', erreur: 'Find the mistake', temps: 'Which tense?', tableau: 'Complete the table',
  introuvable: 'Step not found',
  preparation: 'Getting ready…',
  franchie: 'Step cleared',
  aRefaire: 'Step to redo',
  reussites: { one: '{n} correct on the first try out of {total}', other: '{n} correct on the first try out of {total}' },
  notionPosee: 'The idea is in place. Tomorrow, we move on to the next step.',
  ilFaut: 'You need {n} correct out of {total} on the first try. Re-read “In one sentence”, then redo the step: it stays offered until it is cleared.',
  refaire: 'Redo this step',
  continuerConj: 'Continue: conjugation',
  motif: 'The pattern, one person at a time',
  enUnePhrase: 'In one sentence',
  compris: 'Got it, let’s try',
  autrementType: 'Another way · {type}',
  bonMot: 'Choose the right word',
  choisis: 'Choose',
  ecrisMot: 'Write the word',
  taPhraseAria: 'Your sentence',
  formePour: 'Form for {personne}',
  jaugeEssai: '{repris} done again, {manques} missed, {restants} to go',
  deuxiemeEssai: 'Second try',
  taReponse: 'Your answer',
  reponse: 'Answer',
  reponseAttendue: 'Expected answer',
  presque: 'Correct, but watch the diacritics (ă, â, î, ș, ț).',
  coupDePouce: 'A little hint',
  motsAria: 'Words',
  lettresAria: 'Special letters',
  propositions: 'Choices',
  valider: 'Check',
  jeNeSaisPas: 'I don’t know',
  quitterTitre: 'Quit this step?',
  quitterTexte: 'Nothing is lost: your answers already count.',
}

/** « Understand why » sheet (option E1, chosen by Léo on 2026-12-22). */
export const explication = {
  bouton: 'Understand why',
  fermer: 'Close the explanation',
  pourquoiIci: 'Why here',
  piege: 'The trap',
  phrases: 'Whole sentences',
  retourExercice: 'Back to the exercise',
  titreDefaut: 'The explanation',
}

/** Second-try challenge page (option D1, chosen by Léo on 2026-12-22). */
export const defiEssais = {
  tag: 'We’ll go through them together',
  phraseFr: 'Come on, let’s catch them all!',
  exercices: 'exercises to redo',
  compte: '{n} exercises to redo',
  promesse: 'Redoing them counts: get through them and the step is yours.',
  go: 'Let’s go',
} as const
