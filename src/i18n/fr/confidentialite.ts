// Page « Confidentialité » (Barza v8) : ce qui reste sur l'appareil et ce qui part vers l'IA.
// Chaque phrase doit rester vraie : à revoir quand le vrai serveur d'IA sera branché.

export const confidentialite = {
  titre: 'Confidentialité',
  sous: 'Ce qui reste sur ton téléphone',
  lien: 'En savoir plus sur la confidentialité',
  locale: { titre: 'Sur ton téléphone', texte: 'Ta progression, tes cartes et tes réglages restent sur ton appareil. Le compte est facultatif et, pour l’instant, simulé sur ton téléphone. Pas de publicité, pas de suivi de ton usage.' },
  guide: { titre: 'Conversation à réponses choisies', texte: 'Elle marche sans connexion. Rien n’est envoyé nulle part.' },
  libre: { titre: 'Conversation libre', texte: 'Pour que {nom} réponde à ce que tu écris, tes messages sont envoyés à une IA (Claude, d’Anthropic). Ton prénom et tes autres données ne sont pas transmis. Tu peux désactiver cette option à tout moment dans les Réglages.' },
  voix: { titre: 'Dictée (app Android)', texte: 'Quand tu dictes, ta voix est envoyée au service de reconnaissance vocale de ton téléphone (en général celui de Google), qui peut la traiter sur ses serveurs. Barza ne garde pas l’enregistrement. Tu peux toujours écrire à la place.' },
  test: { titre: 'Version de test', texte: 'Pour l’instant, l’IA est simulée sur ton téléphone : tes messages écrits ne sont envoyés nulle part.' },
} as const
