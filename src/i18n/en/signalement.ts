// Reporting a mistake in an exercise (sheet opened from the verdict banner) and the list in Settings.
export const signalement = {
  lien: 'Report a mistake',
  titre: 'Report a mistake',
  motifs: {
    traduction: 'Wrong translation',
    refusee: 'Correct answer rejected',
    faute: 'Typo in the text',
    audio: 'Audio',
    autre: 'Other',
  },
  note: 'Add a word (optional)…',
  envoyer: 'Send',
  annuler: 'Cancel',
  fermer: 'Close',
  merci: 'Thank you!',
  mercie: 'Your report is kept on your phone (Settings, Reports) and ready to go: choose where to send it.',
  email: 'Send by e-mail',
  copier: 'Copy the text',
  copie: 'Text copied.',
  copieEchec: 'Copying is not possible on this device.',
  reglages: {
    titre: 'Reports',
    aide: 'The mistakes you reported stay on your phone. You can send them again or delete them.',
    vide: 'No reports yet.',
    supprimer: 'Delete',
  },
} as const
