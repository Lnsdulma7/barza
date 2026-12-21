// Session du jour : étapes, bilan et fil du jour de l'accueil.
// (jour/Stepper.svelte, jour/SessionJour.svelte, jour/FilDuJour.svelte)
export const stepper = {
  jeu: 'Jeu',
  scene: 'Scène',
  exercices: 'Exercices',
  cartes: 'Cartes',
  bilan: 'Bilan',
  progressAria: 'Vocabulaire : {etape}',
  quitter: 'Quitter le vocabulaire',
  gain: '+{n} XP',
  avancement: ' · {n}/{total}',
} as const

export const sessionJour = {
  preparation: 'Préparation de la session…',
  /** Mots roumains du bilan (contenu de la langue apprise, pas de l'interface). */
  bravo: 'Bravo, {nom}!',
  bine: 'Bine, {nom}!',
  titre: 'Vocabulaire terminé',
  resume: {
    one: '{minutes} min · {n} réussite sur {total} du premier coup',
    other: '{minutes} min · {n} réussites sur {total} du premier coup',
  },
  motsRevus: 'mots revus',
  nouveauxMots: 'nouveaux mots',
  exercices: 'exercices',
  aRetravailler: { one: '{n} mot à retravailler', other: '{n} mots à retravailler' },
  reviennent: 'Ils reviennent bientôt dans tes révisions.',
  tousDecouverts: 'Tu as découvert tous les mots disponibles. De nouveaux packs arriveront bientôt.',
  continuer: 'Continuer : grammaire',
  retourAccueil: 'Retour à l’accueil',
} as const

export const filDuJour = {
  aria: 'Session du jour',
  sessionDuJour: 'Session du jour',
  terminee: ' · terminée',
  duree: '· ≈ 9 min',
  accomplie: 'Session accomplie',
  aDemain: 'À demain pour la suite.',
  vocabulaire: 'Vocabulaire',
  grammaire: 'Grammaire et conjugaison',
  grammaireCourt: 'Grammaire',
  synthese: 'Synthèse',
  leconsFaites: '{n} sur {total} leçons faites',
  syntheseSous: '10 questions sur les notions du jour',
  ctaAria: '{titre} : {sous}. Étape {n} sur 3.',
  vaincu: '{nom} est vaincu',
  manche: '{nom} a gagné cette manche',
  defie: '{nom} te défie',
  gagneSous: '+15 lei gagnés. Nouveau défi demain.',
  perduSous: 'Rien de perdu : retente ou à demain.',
  dispoSous: '5 questions · facultatif ·',
  lei: '{n} lei',
  revanche: 'Revanche',
  relever: 'Relever le défi',
} as const
