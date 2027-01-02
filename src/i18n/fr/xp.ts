// XP : barème, combo, gel de série, objectif du jour et bloc XP de fin d'exercice.
// (xp/Bareme.svelte, Combo.svelte, ComboFete.svelte, GelInfo.svelte, GoalSheet.svelte, XpFin.svelte, store.ts)
export const xpCategorie = {
  echeance: 'Révisions à l’échéance',
  oublie: 'Mots presque oubliés retrouvés',
  nouveau: 'Nouveaux mots',
  quiz: 'Questions de quiz',
  grammaire: 'Exercices de grammaire',
  conjugaison: 'Conjugaisons',
  lecture: 'Questions sur une histoire',
} as const

export const bareme = {
  fermer: 'Fermer',
  titre: 'Comment gagner de l’XP',
  intro: 'L’XP récompense ce que tu retiens, pas le temps passé. Une erreur ne coûte rien.',
  parBonne: 'Par bonne réponse',
  echeance: 'Révision à l’échéance',
  oublie: 'Mot presque oublié retrouvé',
  oublieSub: 'carte en retard, que tu avais de bonnes chances d’oublier',
  nouveau: 'Nouveau mot appris',
  quiz: 'Quiz',
  quizVal: '4 à 6',
  quizSub: 'QCM 4 · à taper, à trous, dans l’ordre 6',
  grammaire: 'Exercice de grammaire',
  grammaireSub: 'rappel de leçon réussi : +15',
  conjugaison: 'Conjugaison',
  conjugaisonVal: '2 à 5',
  conjugaisonSub: 'case de tableau 2 · sprint, roulette, choix du temps 5',
  multiplicateurs: 'Multiplicateurs',
  niveau: 'Niveau du contenu',
  combo: 'Combo de 5 · 10 · 20',
  comboSub: '« presque juste » ne fait pas monter le combo',
  presque: 'Presque juste (diacritiques)',
  antiFarming: 'Anti-farming',
  memeElement: 'Même élément, même jour',
  memeElementVal: '× ½ puis × ¼, puis 0',
  maitrise: 'Mot maîtrisé revu sans être dû',
  maitriseSub: 'quiz sur des mots déjà stables à 21 jours',
  objectif: 'Objectif du jour : la somme de l’XP de la journée. La série se valide à la moitié de l’objectif du jour ; un gel se gagne tous les 7 jours de série (2 au plus) et protège tout seul un jour manqué.',
} as const

export const combo = {
  aria: 'Combo de {n}',
  chip: 'Combo ×{n}',
  chipPct: 'Combo ×{n} · +{pct} %',
  xp: '+{n} XP',
  fete: '{n} bonnes réponses d’affilée',
} as const

export const gelInfo = {
  titre: 'Le gel de série',
  protege: 'Un gel protège ta série quand tu rates un jour. Il se déclenche {auto}.',
  toutSeul: 'tout seul',
  reserve: 'En réserve :',
  gels: { one: 'gel', other: 'gels' },
  offert: 'Un gel est offert tous les {every} jours de série, ou trouvé dans un coffre. Tu peux en garder {max} au plus.',
  pret: 'Gel prêt. Si tu rates un jour, il se déclenchera tout seul. ❄',
  geler: 'Geler ma série',
  aucun: 'Aucun gel en réserve. On en gagne dans un coffre ou à la boutique.',
  boutique: 'Aller à la boutique',
  fermer: 'Fermer',
} as const

export const goalSheet = {
  titre: 'Objectif du jour',
  converti: {
    phrase: 'Ton objectif de {cartes} est devenu {xp}. Révisions, quiz, grammaire et conjugaisons comptent tous.',
    cartes: { one: '{n} carte', other: '{n} cartes' },
    xp: '{n} XP',
  },
  xp: '{n} XP',
  equiv: '≈ {n} révisions',
  conseille: 'conseillé',
  niveaux: {
    '200': { nom: 'Promenade', difficulte: 'Facile' },
    '400': { nom: 'Randonnée', difficulte: 'Régulier' },
    '600': { nom: 'Ascension', difficulte: 'Costaud' },
    '900': { nom: 'Légendaire', difficulte: 'Légendaire' },
  },
} as const

export const minutes = {
  titre: 'Minutes par jour',
  demain: 'Le nouveau rythme s’applique dès demain.',
  enregistrer: 'Enregistrer',
  aria: 'Minutes par jour',
  min: 'min',
  valeur: '{n} min',
  rythme: { '5': 'Entre 2 activités', '10': 'Une bonne habitude', '15': 'Pour avancer vite', '20': 'Ton rythme actuel', '30': 'Pour t’y plonger vraiment' },
} as const

export const xpFin = {
  gagnee: 'XP gagnée',
  rappel: 'Rappel de leçon réussi',
  combo: 'Bonus de combo',
  piment: 'Bonus piment',
  moutarde: 'Bonus moutarde',
  raifort: 'Bonus raifort',
  sbiten: 'Bonus sbiten',
  cwikla: 'Bonus ćwikła',
  ail: 'Bonus ail mariné',
  achari: 'Bonus achari ya embe',
  yuzukosho: 'Bonus yuzu koshō',
  lajiaoyou: 'Bonus huile de piment',
  gochujang: 'Bonus gochujang',
  tyrokafteri: 'Bonus tyrokafteri',
  huile: 'Bonus huile pimentée',
  pimenton: 'Bonus pimentón',
  reduite: 'XP réduite : déjà vus aujourd’hui ou maîtrisés ({n})',
  erreurs: 'Erreurs ({n})',
  total: 'Total',
  totalXp: '+{n} XP',
  objectif: 'Objectif du jour',
  surGoal: '{today} / {goal} XP',
  serie: 'Série',
  jours: { one: '{n} jour', other: '{n} jours' },
  validee: 'validée aujourd’hui',
  encore: 'encore {n} XP pour la valider',
  comment: 'Comment l’XP est calculée →',
  categorie: '{label} ({n})',
} as const
