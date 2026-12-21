// Onglet Réviser (src/ui/screens/Reviser.svelte).
export const reviser = {
  titre: 'Réviser',
  sousTitre: { fait: 'Tout est fait pour aujourd’hui', etapes: '{n} petites étapes' },
  vide: {
    titre: 'Aucune carte pour l’instant',
    texte: 'Le premier pack de vocabulaire (« Famille et quotidien ») arrive avec la prochaine mise à jour.',
  },
  minutes: '≈ {min} min',
  cartes: {
    titre: 'Tes cartes du jour',
    aRevoir: '{n} à revoir',
    nouvelles: { one: '{n} nouvelle', other: '{n} nouvelles' },
    faites: { one: 'Fait · {n} carte revue', other: 'Fait · {n} cartes revues' },
    rien: 'Rien à revoir aujourd’hui',
    cta: { one: 'Réviser · {n} carte', other: 'Réviser · {n} cartes' },
    attendent: { one: '{n} carte t’attend', other: '{n} cartes t’attendent' },
    dontProduction: 'dont {n} {source} → {cible}',
  },
  lecons: {
    titre: { one: 'Une leçon à revoir', other: '{n} leçons à revoir' },
    sous: '{titre} · 3 exercices',
    aucune: 'Aucune leçon à revoir',
    cta: 'Revoir la leçon',
  },
  quiz: {
    titre: 'Quiz mélangé',
    sous: 'Tous les types et tous les thèmes',
    cta: 'Lancer le quiz',
    corps: '10 questions mélangées',
    types: 'QCM, mots à taper, phrases à trous, dictée.',
    encore: 'Encore un quiz',
  },
  fini: {
    bravo: 'Bravo, c’est fait !',
    suite: 'Les prochaines cartes reviennent au bon moment.',
    calendrier: 'Voir le calendrier',
  },
  outils: {
    titre: 'Tes outils',
    pointsFaibles: 'Points faibles',
    mesCartes: 'Mes cartes',
    calendrier: 'Calendrier',
    aucun: 'aucun',
    serie: 'série {n}',
    aVenir: 'à venir',
  },
} as const
