// Messages du moteur (2/n) : journal d'erreurs, états des cartes, historique, intervalles, initiales des jours.
// (engine/progress.ts, engine/cards-list.ts, engine/srs.ts, engine/celebration.ts)
export const erreursMoteur = {
  diacritiques: 'Diacritiques (ă, â, î, ș, ț)',
  ordre: 'Ordre des mots',
  vocabulaire: 'Vocabulaire · {theme}',
  conjugaison: 'Conjugaison · {temps}',
  gramReflechi: 'Verbes pronominaux',
  gramGenreNeutre: 'Noms neutres',
  gramAlternanceVocalique: 'Alternances de voyelles',
  gramPlurielIrregulier: 'Pluriels irréguliers',
  gramImperatif: 'Impératif',
  gramNumeraux: 'Numéraux',
  gramRepriseComplement: 'Reprise du complément (pe)',
  formeArticleDefini: 'Article défini collé au nom',
  formePluriel: 'Pluriel des noms',
  formeAccordAdjectif: 'Accord de l’adjectif',
  formePresent: 'Présent des verbes',
  formeParticipe: 'Participe (passé composé)',
  tempsPrezent: 'Présent',
  tempsPerfectCompus: 'Passé composé',
  tempsImperfect: 'Imparfait',
  tempsViitor: 'Futur',
  tempsConjunctiv: 'Subjonctif',
  tempsImperativ: 'Impératif',
  tempsConditional: 'Conditionnel',
} as const

export const cartesMoteur = {
  aRevoir: 'À revoir',
  enCours: 'En cours',
  maitrisee: 'Maîtrisée',
  pointFaible: 'Point faible',
  nouvelle: 'Nouvelle',
  suspendue: 'Suspendue',
  vus: 'Déjà vus',
  difficile: 'Difficile',
  bien: 'Bien',
  facile: 'Facile',
} as const

export const intervalle = {
  moins10: '< 10 min',
  min: '{n} min',
  h: '{n} h',
  j: '{n} j',
  mois: '{n} mois',
  ans: { one: '{valeur} an', other: '{valeur} ans' },
} as const

export const initialesJours = {
  /** Sept initiales séparées par des espaces, de dimanche à samedi. */
  semaine: 'D L M M J V S',
} as const
