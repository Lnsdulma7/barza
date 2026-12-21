// Quiz : écran de jeu (src/ui/screens/Quiz.svelte) et préparation (src/ui/QuizSheet.svelte).
// Les consignes, félicitations et noms de types d'exercices viennent du moteur (messages du moteur : PR suivante).
export const quiz = {
  titreParDefaut: 'Quiz',
  preparation: 'Préparation du quiz…',
  progression: 'Progression',
  propositions: 'Propositions',
  taPhrase: 'Ta phrase',
  ecouter: 'Écouter',
  reecouter: 'Réécouter le mot',
  quitterLabel: 'Quitter le quiz',
  vide: {
    titre: 'Rien à interroger',
    texte: 'Aucun mot ne correspond à ces réglages. Coche d’autres thèmes ou active le mélange automatique.',
    retour: 'Retour',
  },
  fin: {
    titre: 'Quiz terminé',
    reussites: {
      one: '{n} réussite sur {total} du premier coup',
      other: '{n} réussites sur {total} du premier coup',
    },
    meilleurCombo: 'Meilleur combo',
    erreursARevoir: { one: '{n} erreur à revoir', other: '{n} erreurs à revoir' },
    parties: 'Ils sont partis d’office dans tes révisions : les mots déjà appris reviennent aujourd’hui, les nouveaux passent en tête des prochains.',
    refaire: 'Refaire un quiz',
    continuer: 'Continuer',
  },
  rattrapage: {
    compteur: 'Rattrapage {n}/{total}',
    bandeau: {
      one: 'Il te reste {n} erreur à refaire. Dernière ligne droite.',
      other: 'Il te reste {n} erreurs à refaire. Dernière ligne droite.',
    },
  },
  boss: {
    coups: {
      one: '{hits} coup sur {vie} · {errors} erreur',
      other: '{hits} coups sur {vie} · {errors} erreurs',
    },
    vie: 'Vie : {reste} sur {vie}',
    erreurs: 'Erreurs',
    uneErreur: 'une erreur = un cœur',
  },
  deuxiemeEssai: 'deuxième essai',
  lanterne: 'Lanterne : la réponse commence par',
  tranchee: {
    titre: 'Question tranchée à l’épée.',
    texte: 'Elle ne reviendra pas dans cet exercice : ni XP, ni cœur perdu, ni effet sur la note.',
    suivante: 'Question suivante',
  },
  cloze: { forme: 'forme de base' },
  ordre: {
    consigne: 'Touche les mots dans l’ordre.',
    enTrop: { one: 'Attention : {n} mot en trop, à laisser de côté.', other: 'Attention : {n} mots en trop, à laisser de côté.' },
  },
  saisie: {
    taReponse: 'Ta réponse',
    diacritiques: 'Les diacritiques comptent : ș et ț avec virgule.',
    lettres: 'Lettres roumaines',
    valider: 'Valider',
    jeNeSaisPas: 'Je ne sais pas',
  },
  correction: {
    reponse: 'Réponse',
    attendue: 'Réponse attendue',
    presque: 'Juste, mais attention aux diacritiques (ă, â, î, ș, ț). Pas de bonus de combo cette fois.',
    ajoute: 'Ajouté d’office à tes révisions.',
    continuer: 'Continuer',
    reviendra: 'Cette question reviendra plus loin dans le quiz.',
    tempsEcoule: 'Temps écoulé',
  },
  quitter: {
    titre: 'Quitter le quiz ?',
    gardees: {
      one: 'Ta réponse est gardée dans tes statistiques.',
      other: 'Tes {n} réponses sont gardées dans tes statistiques.',
    },
    rienPerdu: 'Rien n’est perdu.',
    continuer: 'Continuer le quiz',
    quitter: 'Quitter',
  },
  feuille: {
    titre: 'Préparer un quiz',
    melange: 'Mélange automatique',
    melangeSous: 'Types et thèmes choisis pour toi',
    types: 'Types d’exercices',
    dictee: 'Dictée et paires minimales',
    bientot: 'bientôt',
    themes: 'Thèmes',
    longueur: 'Longueur',
    lancer: 'Lancer le quiz',
  },
} as const
