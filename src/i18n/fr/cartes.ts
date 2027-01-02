// Cartes de vocabulaire : session de révision, Mes cartes, Points faibles, Fiche carte, Journal d'erreurs, Mémo.
// (Session.svelte, MesCartes.svelte, PointsFaibles.svelte, FicheCarte.svelte, Erreurs.svelte, Memo.svelte)
export const commun = {
  sensRec: '{cible} → {source}',
  sensProd: '{source} → {cible}',
  ecouter: 'Écouter',
  retour: 'Retour',
  continuer: 'Continuer',
  quitter: 'Quitter',
  annuler: 'Annuler',
  reinitialiser: 'Réinitialiser',
  reactiver: 'Réactiver',
  suspendre: 'Suspendre',
  progression: 'Progression',
} as const

export const genre = { m: 'masculin', f: 'féminin', n: 'neutre' } as const

/** Nature des mots (champ `pos` des packs). */
export const nature = {
  nom: 'nom', verbe: 'verbe', adjectif: 'adjectif', adverbe: 'adverbe', pronom: 'pronom', 'préposition': 'préposition', conjonction: 'conjonction', 'numéral': 'numéral', classificateur: 'classificateur', particule: 'particule', interjection: 'interjection', autre: 'autre',
} as const

/** Registre des expressions (champ `register`). */
export const registre = { familier: 'familier', soutenu: 'soutenu' } as const

/** Étiquettes des formes d'un mot (clés de `forms`). */
export const formes = {
  sg: 'sing.', sgDef: 'défini', pl: 'pluriel', plDef: 'pl. défini',
  f: 'fém.', mPl: 'masc. pl.', fPl: 'fém. pl.',
  prez1sg: 'eu', prez3sg: 'el/ea', participiu: 'participe',
} as const

export const session = {
  chargement: 'Chargement…',
  finTitre: { rien: 'Rien à revoir', terminee: 'Session terminée' },
  reussites: { one: '{n} réussite sur {total} du premier coup', other: '{n} réussites sur {total} du premier coup' },
  erreursARevoir: { one: '{n} erreur à revoir', other: '{n} erreurs à revoir' },
  reviennent: 'Elles reviennent bientôt dans tes révisions.',
  quitterLabel: 'Quitter la session',
  pointFaible: 'Point faible',
  nouvelle: 'Nouvelle',
  aRevoir: 'À revoir',
  retourner: 'Retourner la carte',
  consigneRec: 'Traduis mentalement, puis touche la carte pour la retourner.',
  consigneProd: 'Dis-le en {cible}, puis touche la carte pour la retourner.',
  rappelRec: 'Écris sa traduction avant de voir la réponse.',
  rappelProd: 'Écris-le en {cible} avant de voir la réponse.',
  rappelAria: 'Ta réponse',
  verifier: 'Vérifier',
  jeNeSaisPas: 'Je ne sais pas',
  changerNote: 'Changer la note',
  rappelJuste: 'Tu as écrit « {reponse} ». Rappel réussi, noté « {note} ».',
  rappelPresque: 'Tu as écrit « {reponse} » : presque, il manque des accents. Noté « {note} ».',
  rappelFaux: 'Tu as écrit « {reponse} ». Pas grave : elle revient bientôt.',
  rappelPasSu: 'Pas grave : elle revient bientôt.',
  nom: 'nom {genre}',
  onDitAussi: 'On dit aussi :',
  afficher: 'Afficher la réponse',
  commentRetrouvee: 'Comment l’as-tu retrouvée ?',
  notes: { again: 'À revoir', hard: 'Difficile', good: 'Bien', easy: 'Facile' },
  toastFaible: 'Carte ajoutée aux points faibles',
  toastDebloquee: 'Bien ancré : la carte {source} → {cible} est débloquée',
  quitter: {
    titre: 'Quitter la session ?',
    gardees: { one: 'Ta réponse est gardée.', other: 'Tes {n} réponses sont gardées.' },
    rienPerdu: 'Rien n’est perdu.',
    reprendreJour: 'Tu pourras reprendre le vocabulaire depuis l’accueil.',
    reprendre: 'Tu pourras reprendre depuis l’onglet Réviser.',
    continuer: 'Continuer la session',
  },
} as const

export const mesCartes = {
  titre: 'Mes cartes',
  retour: 'Retour',
  mots: { one: '{n} mot', other: '{n} mots' },
  filtrees: '{trouvees} sur {total}',
  chercherLabel: 'Chercher une carte',
  chercherPlaceholder: 'Chercher en {cible} ou en français',
  filtreActif: '(filtre actif)',
  filtres: { niveau: 'Niveau', theme: 'Thème', pack: 'Pack', etat: 'État' },
  titresFeuille: { niveau: 'Niveau', theme: 'Thème', pack: 'Pack', etat: 'État des cartes' },
  tous: { niveaux: 'Tous les niveaux', themes: 'Tous les thèmes', packs: 'Tous les packs', etats: 'Tous les états' },
  aucune: 'Aucune carte pour l’instant.',
  aucuneCorrespond: 'Aucune carte ne correspond.',
  effacer: 'Effacer la recherche et les filtres',
  afficherPlus: 'Afficher plus ({n} restantes)',
} as const

export const pointsFaibles = {
  titre: 'Points faibles',
  sous: 'Cartes oubliées encore et encore',
  explication: 'Une carte arrive ici après {n} oublis. Le souci vient souvent de la carte, pas de toi : une autre formulation aide.',
  explication2: 'Les reformulations proposées arriveront avec les prochains packs ; en attendant, tu peux suspendre une carte (son historique est gardé).',
  aucun: 'Aucun point faible pour l’instant.',
  oubliee: 'oubliée {n} fois',
} as const

export const fiche = {
  titre: 'Fiche carte',
  retourLabel: 'Retour à Mes cartes',
  disparue: 'Cette carte n’existe plus dans les packs installés.',
  motAMot: 'Mot à mot : « {texte} »',
  onDitAussi: 'On dit aussi',
  usageMoldave: 'Usage moldave',
  natif: 'À faire confirmer par un locuteur natif.',
  aVerifier: 'Formulation à vérifier',
  historique: 'Historique',
  prochaine: 'prochaine : {quand}',
  pasEncoreRevisee: 'Pas encore révisée.',
  reinitialisee: 'Réinitialisée',
  premiereFois: '1re fois · ',
  toutAfficher: 'Tout afficher ({n})',
  suspendue: 'suspendue',
  pasEncoreVue: 'pas encore vue',
  aujourdhui: 'aujourd’hui',
  dans: 'dans {duree}',
  pluriel: 'pluriel',
  expression: 'expression',
  expressionRegistre: 'expression ({registre})',
  pack: 'pack {titre}',
  aideSuspendue: 'Suspendue : hors des révisions, progression et historique gardés.',
  aide: 'Suspendre met la carte en pause sans rien perdre. Réinitialiser la fait repartir de zéro.',
  reinitTitre: 'Réinitialiser « {mot} » ?',
  reinitTexte: 'La carte redevient nouvelle : sa progression repart de zéro.',
  reinitProd: 'Le sens {source} → {cible} est retiré et se redébloquera plus tard.',
  reinitHistorique: 'L’historique reste visible.',
} as const

export const erreurs = {
  titre: 'Journal d’erreurs',
  sous: 'Regroupées par point de grammaire',
  periode: 'Période',
  aucune: 'Aucune erreur sur cette période.',
  aucuneAide: 'Les erreurs des quiz et des leçons arrivent ici, rangées par point : article, pluriel, diacritiques, vocabulaire d’un thème…',
  nombre: { one: '{n} erreur', other: '{n} erreurs' },
  sEntrainer: 'S’entraîner dessus',
  pied: 'Les cartes oubliées en révision sont dans « Points faibles » (onglet Réviser).',
} as const

export const memo = {
  titre: 'Mémo',
  sous: 'Apprendre · Grammaire',
  themes: 'Thèmes',
  voirLecon: 'Voir la leçon →',
  bientot: 'Les tableaux arriveront avec les leçons.',
} as const
