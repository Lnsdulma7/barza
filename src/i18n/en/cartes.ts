// Vocabulary cards: review session, My cards, Weak spots, Card page, Mistake log, Memo.
export const commun = {
  sensRec: '{cible} → {source}',
  sensProd: '{source} → {cible}',
  ecouter: 'Listen',
  retour: 'Back',
  continuer: 'Continue',
  quitter: 'Quit',
  annuler: 'Cancel',
  reinitialiser: 'Reset',
  reactiver: 'Reactivate',
  suspendre: 'Suspend',
  progression: 'Progress',
}

export const genre = { m: 'masculine', f: 'feminine', n: 'neuter' }

/** Parts of speech (`pos` field of the packs). */
export const nature = {
  nom: 'noun', verbe: 'verb', adjectif: 'adjective', adverbe: 'adverb', pronom: 'pronoun', 'préposition': 'preposition', conjonction: 'conjunction', 'numéral': 'numeral', classificateur: 'measure word', particule: 'particle', interjection: 'interjection', autre: 'other',
}

/** Register of expressions (`register` field). */
export const registre = { familier: 'informal', soutenu: 'formal' }

/** Labels of the forms of a word (keys of `forms`). */
export const formes = {
  sg: 'sing.', sgDef: 'definite', pl: 'plural', plDef: 'def. plural',
  f: 'fem.', mPl: 'masc. pl.', fPl: 'fem. pl.',
  prez1sg: 'eu', prez3sg: 'el/ea', participiu: 'participle',
}

export const session = {
  chargement: 'Loading…',
  finTitre: { rien: 'Nothing to review', terminee: 'Session finished' },
  reussites: { one: '{n} correct out of {total} on the first try', other: '{n} correct out of {total} on the first try' },
  erreursARevoir: { one: '{n} mistake to review', other: '{n} mistakes to review' },
  reviennent: 'They come back soon in your reviews.',
  quitterLabel: 'Quit the session',
  pointFaible: 'Weak spot',
  nouvelle: 'New',
  aRevoir: 'To review',
  retourner: 'Flip the card',
  consigneRec: 'Translate in your head, then tap the card to flip it.',
  consigneProd: 'Say it in {cible}, then tap the card to flip it.',
  rappelRec: 'Write its translation before seeing the answer.',
  rappelProd: 'Write it in {cible} before seeing the answer.',
  rappelAria: 'Your answer',
  verifier: 'Check',
  jeNeSaisPas: 'I don’t know',
  changerNote: 'Change the grade',
  rappelJuste: 'You wrote “{reponse}”. Recalled, graded “{note}”.',
  rappelPresque: 'You wrote “{reponse}”: almost, some accents are missing. Graded “{note}”.',
  rappelFaux: 'You wrote “{reponse}”. No worries: it will come back soon.',
  rappelPasSu: 'No worries: it will come back soon.',
  nom: '{genre} noun',
  onDitAussi: 'Also said:',
  afficher: 'Show the answer',
  commentRetrouvee: 'How did you recall it?',
  notes: { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' },
  toastFaible: 'Card added to weak spots',
  toastDebloquee: 'Well learned: the {source} → {cible} card is unlocked',
  quitter: {
    titre: 'Quit the session?',
    gardees: { one: 'Your answer is kept.', other: 'Your {n} answers are kept.' },
    rienPerdu: 'Nothing is lost.',
    reprendreJour: 'You can resume the vocabulary from the home screen.',
    reprendre: 'You can resume from the Review tab.',
    continuer: 'Continue the session',
  },
}

export const mesCartes = {
  titre: 'My cards',
  retour: 'Back',
  mots: { one: '{n} word', other: '{n} words' },
  filtrees: '{trouvees} of {total}',
  chercherLabel: 'Search for a card',
  chercherPlaceholder: 'Search in {cible} or English',
  filtreActif: '(filter on)',
  filtres: { niveau: 'Level', theme: 'Theme', pack: 'Pack', etat: 'Status' },
  titresFeuille: { niveau: 'Level', theme: 'Theme', pack: 'Pack', etat: 'Card status' },
  tous: { niveaux: 'All levels', themes: 'All themes', packs: 'All packs', etats: 'All statuses' },
  aucune: 'No cards yet.',
  aucuneCorrespond: 'No card matches.',
  effacer: 'Clear search and filters',
  afficherPlus: 'Show more ({n} left)',
}

export const pointsFaibles = {
  titre: 'Weak spots',
  sous: 'Cards forgotten again and again',
  explication: 'A card lands here after {n} lapses. The problem often comes from the card, not from you: another wording helps.',
  explication2: 'Suggested rewordings will come with the next packs; meanwhile you can suspend a card (its history is kept).',
  aucun: 'No weak spots yet.',
  oubliee: 'forgotten {n} times',
}

export const fiche = {
  titre: 'Card',
  retourLabel: 'Back to My cards',
  disparue: 'This card no longer exists in the installed packs.',
  motAMot: 'Word for word: “{texte}”',
  onDitAussi: 'Also said',
  usageMoldave: 'Moldovan usage',
  natif: 'To be confirmed by a native speaker.',
  aVerifier: 'Wording to check',
  historique: 'History',
  prochaine: 'next: {quand}',
  pasEncoreRevisee: 'Not reviewed yet.',
  reinitialisee: 'Reset',
  premiereFois: '1st time · ',
  toutAfficher: 'Show all ({n})',
  suspendue: 'suspended',
  pasEncoreVue: 'not seen yet',
  aujourdhui: 'today',
  dans: 'in {duree}',
  pluriel: 'plural',
  expression: 'expression',
  expressionRegistre: 'expression ({registre})',
  pack: 'pack {titre}',
  aideSuspendue: 'Suspended: out of the reviews, progress and history kept.',
  aide: 'Suspending pauses the card without losing anything. Resetting starts it again from zero.',
  reinitTitre: 'Reset “{mot}”?',
  reinitTexte: 'The card becomes new again: its progress restarts from zero.',
  reinitProd: 'The {source} → {cible} direction is removed and will unlock again later.',
  reinitHistorique: 'The history stays visible.',
}

export const erreurs = {
  titre: 'Mistake log',
  sous: 'Grouped by grammar point',
  periode: 'Period',
  aucune: 'No mistakes in this period.',
  aucuneAide: 'Mistakes from quizzes and lessons land here, sorted by point: article, plural, diacritics, vocabulary of a theme…',
  nombre: { one: '{n} mistake', other: '{n} mistakes' },
  sEntrainer: 'Practise this',
  pied: 'Cards forgotten in reviews are in “Weak spots” (Review tab).',
}

export const memo = {
  titre: 'Memo',
  sous: 'Learn · Grammar',
  themes: 'Themes',
  voirLecon: 'See the lesson →',
  bientot: 'The tables will arrive with the lessons.',
}
