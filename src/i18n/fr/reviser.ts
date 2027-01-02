// Onglet Réviser (src/ui/screens/Reviser.svelte).
export const reviser = {
  titre: 'Réviser',
  vide: {
    titre: 'Aucune carte pour l’instant',
    texte: 'Le premier pack de vocabulaire (« Famille et quotidien ») arrive avec la prochaine mise à jour.',
  },
  maitre: {
    alt: 'Le maître cigogne de l’école',
    debut: { one: '{n} révision, ≈ {min} min. On commence par les mots.', other: '{n} révisions, ≈ {min} min. On commence par les mots.' },
    lecon: 'Trois exercices suffisent pour la garder en tête.',
    verbes: 'Une forme à retrouver, une carte chacune.',
    premiere: 'Rien à revoir pour l’instant : on commence par les nouveaux mots.',
    fin: 'Laisse reposer : ta mémoire travaille aussi la nuit.',
  },
  onglets: { label: 'Ce qu’il y a à revoir', mots: 'Mots', lecon: 'Leçon', verbes: 'Verbes' },
  paquet: {
    mot: 'Que veut dire',
    motProd: 'Comment dit-on',
    lecon: 'Leçon à revoir',
    indice: 'Cherche dans ta tête, puis retourne la carte.',
    leconIndice: '3 exercices au hasard, ≈ 2 min',
    verbeIndice: 'Dis la forme dans ta tête, puis retourne la carte.',
    ctaMots: { one: 'Réviser · {n} mot', other: 'Réviser · {n} mots' },
    ctaLecon: 'Revoir la leçon',
    ctaVerbes: 'Réviser · {n} verbes',
  },
  premiere: { titre: 'Rien à revoir pour l’instant', texte: 'Tes premiers mots arrivent avec « Nouveaux ». Ils reviendront ici au bon moment.' },
  fait: { titre: 'Tout est revu', demain: { one: 'À demain pour {n} révision', other: 'À demain pour {n} révisions' }, repos: 'Les prochaines cartes reviennent au bon moment.' },
  tuiles: { titre: 'Si tu as encore envie', nouveaux: 'Nouveaux', nouveauxSous: { one: '{n} mot', other: '{n} mots' }, quiz: 'Quiz', quizSous: '10 questions', faibles: 'Points faibles', faiblesSous: { one: '{n} mot', other: '{n} mots' } },
  memoire: { titre: 'Ta mémoire', solides: 'maîtrisés', enCours: 'en cours', aDecouvrir: 'à découvrir' },
  voirCartes: { one: 'Voir mon mot', other: 'Voir mes {n} mots' },
  calendrier: 'Calendrier de la série',
  cartes: {
    faites: { one: 'Fait · {n} carte revue', other: 'Fait · {n} cartes revues' },
  },
} as const
