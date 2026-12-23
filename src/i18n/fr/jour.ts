// Session du jour : étapes, bilan et fil du jour de l'accueil.
// (jour/Stepper.svelte, jour/SessionJour.svelte, jour/FilDuJour.svelte)
export const stepper = {
  jeu: 'Jeu',
  scene: 'Scène',
  comprendre: 'Comprendre',
  construire: 'Construire',
  parler: 'Parler',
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
  repliquesDites: 'répliques dites',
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

export const ecouterScene = {
  consigne: 'Écoute la scène sans le texte',
  indice: '{lieu}',
  enCours: 'Les alliés parlent…',
  reecouter: 'Réécouter',
  afficher: 'Afficher le texte',
  nePeuxPas: 'Je ne peux pas écouter',
} as const

export const parler = {
  consigne: 'Répète avec {nom}',
  phrase: 'Phrase {n} sur {total}',
  ecouterModele: 'Écouter le modèle',
  arreterModele: 'Arrêter',
  dire: 'Écoute, puis dis la phrase à voix haute.',
  enregistrer: 'Enregistrer ma voix',
  arreterRec: 'Arrêter l’enregistrement',
  enCours: 'Enregistrement · {n} s',
  reecouterMoi: 'Écouter ma voix',
  arreterMoi: 'Arrêter',
  reessayerMicro: 'Réessayer le micro',
  sansMicro: 'Dis la phrase à voix haute, puis évalue-toi.',
  evalTitre: 'Comment c’était ?',
  aRefaire: 'À refaire',
  presque: 'Presque',
  bienDit: 'Bien dit',
  suivante: 'Phrase suivante',
  terminer: 'Terminer',
  nePeuxPas: 'Je ne peux pas parler',
  note: 'Ta voix reste sur ce téléphone et n’est pas gardée. L’évaluation est la tienne : aucune note automatique.',
  micRefuse: 'Micro refusé : autorise-le dans les réglages du site (cadenas de Chrome), ou dis la phrase sans t’enregistrer.',
  micAbsent: 'Pas de micro disponible ici : dis la phrase à voix haute, sans t’enregistrer.',
  micPasDemarre: 'Le micro n’a pas démarré : dis la phrase à voix haute, sans t’enregistrer.',
} as const

export const exercices = {
  comprends: 'Que veut dire cette réplique ?',
  ecris: 'Écris en {cible}',
  ecoutEcris: 'Écoute et écris',
  tape: 'Tape ta réponse',
  nePeuxEcouter: 'Je ne peux pas écouter',
  presque: 'Juste, mais attention aux diacritiques (ă, â, î, ș, ț).',
  voirScene: 'Voir la scène',
  cacherScene: 'Cacher la scène',
  ecouteEt: 'Écoute {nom} et choisis',
  ecouteChoisis: 'Écoute et choisis',
  commentDit: 'Comment dit-on en {cible} ?',
  associe: 'Associe les paires',
  complete: 'Complète la réplique',
  remets: 'Remets dans l’ordre',
  ecouter: 'Écouter',
  lent: 'lent',
  lentAria: 'Écouter lentement',
  touchePaires: 'Touche un mot {cible}, puis sa traduction.',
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

/** Une « marche » de grammaire ou de conjugaison (Aujourd'hui › Apprendre). (jour/Marche.svelte) */
export const marche = {
  etapeAria: 'Étape : {etape}',
  regarder: 'Regarder', avecAide: 'Avec aide', toutSeul: 'Tout seul', autrement: 'Autrement', bravo: 'Bravo',
  voir: 'Voir', aide: 'Aidé', seul: 'Seul', varier: 'Varier',
  ordre: 'Remets en ordre', erreur: 'Trouve l’erreur', temps: 'Quel temps ?', tableau: 'Complète le tableau',
  contexte: 'Session du jour · {type}',
  conjugaison: 'conjugaison',
  grammaire: 'grammaire',
  introuvable: 'Marche introuvable',
  preparation: 'Préparation…',
  franchie: 'Marche franchie',
  aRefaire: 'Marche à refaire',
  reussites: { one: '{n} réussite du premier coup sur {total}', other: '{n} réussites du premier coup sur {total}' },
  notionPosee: 'La notion est posée. Demain, on passe à la marche suivante.',
  ilFaut: 'Il faut {n} réussites sur {total} du premier coup. Relis « En une phrase », puis refais la marche : elle reste proposée tant qu’elle n’est pas franchie.',
  refaire: 'Refaire cette marche',
  continuerConj: 'Continuer : conjugaison',
  motif: 'Le motif, une personne à la fois',
  enUnePhrase: 'En une phrase',
  compris: 'J’ai compris, on essaie',
  autrementType: 'Autrement · {type}',
  bonMot: 'Choisis le bon mot',
  choisis: 'Choisis',
  ecrisMot: 'Écris le mot',
  taPhraseAria: 'Ta phrase',
  formePour: 'Forme pour {personne}',
  jaugeEssai: '{repris} repris, {manques} manqués, {restants} à reprendre',
  deuxiemeEssai: 'Deuxième essai',
  taReponse: 'Ta réponse',
  reponse: 'Réponse',
  reponseAttendue: 'Réponse attendue',
  presque: 'Juste, mais attention aux diacritiques (ă, â, î, ș, ț).',
  coupDePouce: 'Coup de pouce',
  motsAria: 'Mots',
  lettresAria: 'Lettres spéciales',
  propositions: 'Propositions',
  valider: 'Valider',
  jeNeSaisPas: 'Je ne sais pas',
  quitterTitre: 'Quitter cette marche ?',
  quitterTexte: 'Rien n’est perdu : tes réponses comptent déjà.',
} as const

/** Feuille « Comprendre pourquoi » (option E1 validée par Léo le 2026-12-22). */
export const explication = {
  bouton: 'Comprendre pourquoi',
  fermer: 'Fermer l’explication',
  pourquoiIci: 'Pourquoi ici',
  piege: 'Le piège',
  phrases: 'Des phrases entières',
  retourExercice: 'Revenir à l’exercice',
  titreDefaut: 'L’explication',
} as const

/** Page de défi des deuxièmes essais (option D1 validée par Léo le 2026-12-22). */
export const defiEssais = {
  tag: 'On les revoit ensemble',
  phraseFr: 'Allez, on les attrape tous !',
  exercices: 'exercices à reprendre',
  compte: '{n} exercices à reprendre',
  promesse: 'La reprise compte : va au bout et la marche est à toi.',
  go: 'On y va',
} as const
