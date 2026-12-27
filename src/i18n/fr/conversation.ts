// Conversation avec un allié (Barza v8) : conversation.* (écran), convReglages.* (Réglages), convTuile.* (accueil de Lire & parler).
// Les répliques de Bunica et les réponses sont du contenu (content/conversations/) ; ici, seulement l'interface.

export const conversation = {
  quitter: 'Quitter la conversation',
  barreAria: 'Conversation : {n} échanges sur {total}',
  filAria: 'Conversation avec {nom}',
  ecouter: 'Écouter {nom}',
  reflechit: '{nom} réfléchit…',
  choisis: 'Choisis ta réponse',
  ecris: 'Écris ta réponse',
  envoyer: 'Envoyer',
  micDicter: 'Dicter ta réponse',
  micEcoute: 'Je t’écoute…',
  micRien: 'Je n’ai rien entendu. Réessaie ou écris ta réponse.',
  micRefuse: 'Le micro est refusé. Autorise-le dans les réglages du téléphone, ou écris ta réponse.',
  micErreur: 'La dictée n’a pas démarré. Tu peux écrire ta réponse.',
  continuer: 'Continuer',
  presque: 'Presque !',
  faux: 'Pas tout à fait',
  accents: 'Pense aux accents : ă, â, î, ș, ț.',
  laBonne: 'La bonne réponse',
  introuvable: 'Cette conversation n’existe plus.',
  erreurReseau: 'Le message n’est pas parti. Vérifie ta connexion et réessaie.',
  oral: {
    parler: 'Appuie et réponds',
    parle: '{nom} parle…',
    envoyer: 'Appuie pour envoyer',
    pret: 'Appuie pour envoyer ton message',
    recommencer: 'Recommencer',
    peuxPas: 'Je ne peux pas parler',
    lireCorrection: 'Écouter la bonne phrase',
  },
  reseau: {
    titre: 'Tu es hors connexion',
    texte: 'Tu peux quand même parler avec {nom} : elle te propose des réponses à choisir.',
    suite: 'La conversation libre reviendra avec le réseau.',
    cta: 'Continuer avec {nom}',
  },
  plafond: {
    titre: 'À demain pour la conversation libre',
    texte: 'En attendant, {nom} te propose des réponses à choisir.',
    cta: 'Continuer avec {nom}',
  },
  consentement: {
    titre: 'Discute librement avec {nom}',
    texte: '{nom} te répond grâce à Claude, l’IA d’Anthropic, qui reçoit tes messages écrits ou dictés.',
    doux: 'Ton prénom n’est pas transmis. Tu peux désactiver cette option dans les réglages.',
    simule: 'Pour l’instant, les réponses de {nom} sont simulées : rien n’est envoyé.',
    simulePlusTard: 'Plus tard, {nom} répondra grâce à Claude, l’IA d’Anthropic, qui recevra tes messages écrits. Tu peux désactiver cette option dans les réglages.',
    accepter: 'Accepter et continuer',
    plusTard: 'Plus tard',
  },
  fin: {
    titreRo: 'Ce conversație frumoasă!',
    titreEn: 'What a lovely conversation!',
    titre: 'Quelle belle conversation !',
    essaiRo: 'Bravo pentru încercare!',
    essaiEn: 'Well done for trying!',
    essai: 'Bravo d’avoir essayé !',
    justes: 'phrases justes',
    sur: 'sur {total}',
    adieuRo: 'Pe mâine!',
    adieuEn: 'See you tomorrow!',
    adieu: 'À demain !',
    revoir: { one: 'Revoir mon erreur', other: 'Revoir mes {n} erreurs' },
    terminer: 'Terminer',
  },
  revue: {
    titre: 'Mes erreurs',
    ta: 'Ta réponse',
    juste: 'La bonne réponse',
    retour: 'Terminer',
  },
} as const

export const convReglages = {
  titre: 'Conversation avec l’IA',
  ia: 'Conversation libre avec l’IA',
  iaAide: 'Bunica répond à tes messages écrits grâce à Claude, l’IA d’Anthropic. Désactive-la ici à tout moment : les conversations à réponses choisies restent disponibles.',
  sim: 'Simuler l’IA (test)',
  simAide: 'Rien n’est envoyé : des réponses prévues remplacent l’IA, le temps des essais.',
} as const

export const convTuile = {
  sous: '10 échanges, réponses à choisir',
  sousMeilleure: 'Meilleure note : {n} sur {total}',
} as const
