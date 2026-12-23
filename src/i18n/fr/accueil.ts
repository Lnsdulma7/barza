// Écran Accueil (src/ui/screens/Accueil.svelte).
export const accueil = {
  langueApprise: 'Langue apprise : {langue}, niveau {niveau}',
  serie: {
    ouvrir: { one: 'Série de {n} jour : ouvrir le calendrier', other: 'Série de {n} jours : ouvrir le calendrier' },
    ouvrirGelee: {
      one: 'Série de {n} jour, gelée, protégée par un gel : ouvrir le calendrier',
      other: 'Série de {n} jours, gelée, protégée par un gel : ouvrir le calendrier',
    },
    validee: 'Série validée aujourd’hui',
    valideeDes: 'Série validée dès {xp} XP',
  },
  coeurs: {
    ouvrir: { one: '{n} cœur : ouvrir le sac', other: '{n} cœurs : ouvrir le sac' },
    ouvrirProchain: { one: '{n} cœur, +1 à {heure} : ouvrir le sac', other: '{n} cœurs, +1 à {heure} : ouvrir le sac' },
  },
  gels: { one: '{n} gel de série : voir à quoi ça sert', other: '{n} gels de série : voir à quoi ça sert' },
  bandeau: {
    titre: 'Nouvelle série, c’est reparti',
    corps: {
      one: 'Ton record reste à {n} jour. La série se valide dès {xp} XP, et un gel se gagne au 7e jour.',
      other: 'Ton record reste à {n} jours. La série se valide dès {xp} XP, et un gel se gagne au 7e jour.',
    },
    fermer: 'Fermer',
  },
  pause: {
    titre: 'Exercices en pause',
    reprise: 'Reprise à {heure}',
    repriseBientot: 'Reprise bientôt',
    coeurRegagne: '+1 cœur toutes les 4 h',
    essaisUtilises: 'Le quiz de récupération du jour est utilisé.',
    garde: {
      quiz: 'Ton quiz reste gardé à la question {question}.',
      rappel: 'Ton rappel reste gardé à la question {question}.',
      lecon: 'Ta leçon reste gardée à la question {question}.',
    },
    plume: 'Utiliser une plume · +{n} cœurs',
    toujoursOuvert: 'Toujours ouvert',
    toujoursOuvertListe: 'Révisions « À revoir » · Lecture des leçons · Mes cartes · Progression',
  },
  revisions: {
    titre: 'Faire mes révisions',
    aRevoirSansCoeur: '{n} à revoir · sans cœurs',
    gratuites: 'Les révisions ne coûtent jamais de cœur',
  },
  reprendre: {
    titre: { quiz: 'Reprendre ton quiz', rappel: 'Reprendre ton rappel', lecon: 'Reprendre ta leçon' },
    garde: {
      quiz: 'gardé à la question {question}',
      rappel: 'gardé à la question {question}',
      lecon: 'gardée à la question {question}',
    },
  },
  tuile: {
    aRevoir: 'À revoir',
    mots: { one: '{n} mot', other: '{n} mots' },
    reviser: 'Réviser · {min} min →',
  },
  jour: {
    vocabulaire: 'Vocabulaire',
    reprendre: 'Reprendre là où tu t’es arrêté',
    motsARevoir: {
      one: '{n} mot à revoir + {nouveaux} nouveaux',
      other: '{n} mots à revoir + {nouveaux} nouveaux',
    },
    nouveauxMots: '{nouveaux} nouveaux mots',
  },
  bulle: {
    fini: 'À demain !',
    conjugaison: 'Bien ! Conjugaison ?',
    grammaire: 'Bravo ! Grammaire ?',
    quiz: 'Un petit quiz ?',
    objectifAtteint: 'C’est bon pour aujourd’hui !',
    flammeRepart: '{xp} XP et elle repart.',
    retour: 'Content de te revoir !',
    encore: 'Allez, encore un peu !',
    debut: 'Allez, on commence !',
  },
  coffre: {
    plusieurs: '{n} coffres à ouvrir',
    unSeul: '{label} à ouvrir',
  },
  pourLePlaisir: 'Pour le plaisir',
  bientot: 'Bientôt',
  bientotDisponible: 'Bientôt disponible',
  parlerAvecLilia: 'Parler avec Lilia',
  parlerAvecLiliaSous: 'Une vraie conversation, à voix haute',
  niveauParCompetence: 'Niveau par compétence',
  niveauParCompetenceSous: 'Écouter, lire, écrire, parler',
} as const
