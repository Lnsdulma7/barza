// Engine messages (2/n): mistake log, card statuses, history, intervals, day initials.
export const erreursMoteur = {
  diacritiques: 'Diacritics (ă, â, î, ș, ț)',
  ordre: 'Word order',
  vocabulaire: 'Vocabulary · {theme}',
  conjugaison: 'Conjugation · {temps}',
  gramReflechi: 'Reflexive verbs',
  gramGenreNeutre: 'Neuter nouns',
  gramAlternanceVocalique: 'Vowel alternations',
  gramPlurielIrregulier: 'Irregular plurals',
  gramImperatif: 'Imperative',
  gramNumeraux: 'Numerals',
  gramRepriseComplement: 'Object doubling (pe)',
  formeArticleDefini: 'Definite article attached to the noun',
  formePluriel: 'Plural of nouns',
  formeAccordAdjectif: 'Adjective agreement',
  formePresent: 'Present tense of verbs',
  formeParticipe: 'Participle (perfect tense)',
  tempsPrezent: 'Present',
  tempsPerfectCompus: 'Perfect',
  tempsImperfect: 'Imperfect',
  tempsViitor: 'Future',
  tempsConjunctiv: 'Subjunctive',
  tempsImperativ: 'Imperative',
  tempsConditional: 'Conditional',
}

export const cartesMoteur = {
  aRevoir: 'To review',
  enCours: 'In progress',
  maitrisee: 'Mastered',
  pointFaible: 'Weak spot',
  nouvelle: 'New',
  suspendue: 'Suspended',
  vus: 'Already seen',
  difficile: 'Hard',
  bien: 'Good',
  facile: 'Easy',
}

export const intervalle = {
  moins10: '< 10 min',
  min: '{n} min',
  h: '{n} h',
  j: '{n} d',
  mois: '{n} mo',
  ans: { one: '{valeur} yr', other: '{valeur} yrs' },
}

export const initialesJours = {
  /** Seven initials separated by spaces, from Sunday to Saturday. */
  semaine: 'S M T W T F S',
}
