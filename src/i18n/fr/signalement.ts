// Signalement d'une erreur dans un exercice (feuille ouverte depuis le bandeau de verdict) et liste dans les Réglages.
export const signalement = {
  lien: 'Signaler une erreur',
  titre: 'Signaler une erreur',
  motifs: {
    traduction: 'Traduction fausse',
    refusee: 'Réponse refusée à tort',
    faute: 'Faute dans le texte',
    audio: 'Audio',
    autre: 'Autre',
  },
  note: 'Un mot en plus (facultatif)…',
  envoyer: 'Envoyer',
  annuler: 'Annuler',
  fermer: 'Fermer',
  merci: 'Merci !',
  mercie: 'Ton signalement est gardé sur ton téléphone (Réglages, Signalements) et prêt à partir : choisis où l’envoyer.',
  email: 'Envoyer par e-mail',
  copier: 'Copier le texte',
  copie: 'Texte copié.',
  copieEchec: 'Copie impossible sur cet appareil.',
  reglages: {
    titre: 'Signalements',
    aide: 'Les erreurs que tu as signalées restent sur ton téléphone. Tu peux les renvoyer ou les supprimer.',
    vide: 'Aucun signalement pour l’instant.',
    supprimer: 'Supprimer',
  },
} as const
