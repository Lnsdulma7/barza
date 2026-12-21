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
  avancement: '· {n}/{total}',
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

/** Prénoms courts des alliés, tels qu'affichés dans les répliques. */
export const alliesCourt = { andrei: 'Andrei', bunica: 'Bunica', cumatra: 'Tania', nicu: 'Nea Nicu', lilia: 'Lilia', nanas: 'Nașul' } as const

export const scene = {
  indice: '{lieu}. Touche un mot surligné pour sa traduction.',
  motDuJour: 'Mot du jour · il entre dans tes révisions',
  dejaVu: 'Déjà vu',
  ecouterReplique: 'Écouter la réplique',
  motsDuJour: 'Les {n} mots du jour',
  arreter: 'Arrêter',
  toutEcouter: 'Tout écouter',
  cacherFr: 'Cacher le français',
  voirFr: 'Voir en français',
  sEntrainer: 'On s’entraîne',
} as const

export const exercices = {
  ecouteEt: 'Écoute {nom} et choisis',
  ecouteChoisis: 'Écoute et choisis',
  commentDit: 'Comment dit-on en roumain ?',
  associe: 'Associe les paires',
  complete: 'Complète la réplique',
  remets: 'Remets dans l’ordre',
  ecouter: 'Écouter',
  lent: 'lent',
  lentAria: 'Écouter lentement',
  touchePaires: 'Touche un mot roumain, puis sa traduction.',
  toucheOrdre: 'Touche les mots dans l’ordre.',
  propositions: 'Propositions',
  toutesTrouvees: 'Toutes trouvées',
  reponse: 'Réponse :',
  ratesReviennent: 'Les mots ratés reviendront bientôt dans tes révisions.',
  continuer: 'Continuer',
  valider: 'Valider',
} as const

export const jeuTrous = {
  barza: 'Barza',
  propositions: 'Propositions',
  presque: 'Presque : relis la phrase.',
  commentDit: 'Comment dit-on « {mot} » ?',
  continuer: 'Continuer',
} as const

export const jeuVendange = {
  pasMur: 'Pas mûr : réécoute le mot, cette grappe reviendra.',
  ecouterMot: 'Écouter le mot',
  panierPlein: 'Panier plein : {n} grappes.',
  continuer: 'Continuer',
  indiceEcoute: 'Écoute le mot, puis touche la grappe de sa traduction.',
  indiceLis: 'Lis le mot, puis touche la grappe de sa traduction.',
} as const

export const feteFin = {
  etape: 'Étape {n}',
  bravo: 'Bravo {prenom}, c’est dans la poche pour aujourd’hui.',
  facultatif: 'Facultatif ·',
  leiAGagner: '{n} lei à gagner',
  pourquoiTitre: '5 questions sur tes mots du jour.',
  pourquoi: 'Les retrouver une fois de plus aujourd’hui t’aide à les garder.',
  plusTard: 'Plus tard',
  attendra: 'Il t’attendra sur l’accueil',
} as const
