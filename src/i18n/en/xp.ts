// XP: scale, combo, streak freeze, daily goal and end-of-exercise XP block.
export const xpCategorie = {
  echeance: 'Reviews that were due',
  oublie: 'Almost-forgotten words recovered',
  nouveau: 'New words',
  quiz: 'Quiz questions',
  grammaire: 'Grammar exercises',
  conjugaison: 'Conjugations',
  lecture: 'Questions about a story',
}

export const bareme = {
  fermer: 'Close',
  titre: 'How to earn XP',
  intro: 'XP rewards what you retain, not the time spent. A mistake costs nothing.',
  parBonne: 'Per correct answer',
  echeance: 'Review that was due',
  oublie: 'Almost-forgotten word recovered',
  oublieSub: 'overdue card that you were likely to forget',
  nouveau: 'New word learned',
  quiz: 'Quiz',
  quizVal: '4 to 6',
  quizSub: 'Multiple choice 4 · typed, fill-in, ordering 6',
  grammaire: 'Grammar exercise',
  grammaireSub: 'lesson recall passed: +15',
  conjugaison: 'Conjugation',
  conjugaisonVal: '2 to 5',
  conjugaisonSub: 'table cell 2 · sprint, roulette, tense choice 5',
  multiplicateurs: 'Multipliers',
  niveau: 'Content level',
  combo: 'Combo of 5 · 10 · 20',
  comboSub: '“almost right” doesn’t raise the combo',
  presque: 'Almost right (diacritics)',
  antiFarming: 'Anti-farming',
  memeElement: 'Same item, same day',
  memeElementVal: '× ½ then × ¼, then 0',
  maitrise: 'Mastered word reviewed when not due',
  maitriseSub: 'quiz on words already stable at 21 days',
  objectif: 'Daily goal: the sum of the day’s XP. The streak is completed at half the daily goal; a freeze is earned every 7 streak days (2 at most) and protects a missed day on its own.',
}

export const combo = {
  aria: 'Combo of {n}',
  chip: 'Combo ×{n}',
  chipPct: 'Combo ×{n} · +{pct}%',
  xp: '+{n} XP',
  fete: '{n} correct answers in a row',
}

export const gelInfo = {
  titre: 'The streak freeze',
  protege: 'A freeze protects your streak when you miss a day. It triggers {auto}.',
  toutSeul: 'on its own',
  reserve: 'In reserve:',
  gels: { one: 'freeze', other: 'freezes' },
  offert: 'A freeze is given every {every} streak days, or found in a chest. You can keep {max} at most.',
  pret: 'Freeze ready. If you miss a day, it triggers on its own. ❄',
  geler: 'Freeze my streak',
  aucun: 'No freeze in reserve. You can get one from a chest or in the shop.',
  boutique: 'Go to the shop',
  fermer: 'Close',
}

export const goalSheet = {
  titre: 'Daily goal',
  converti: {
    phrase: 'Your goal of {cartes} became {xp}. Reviews, quizzes, grammar and conjugations all count.',
    cartes: { one: '{n} card', other: '{n} cards' },
    xp: '{n} XP',
  },
  xp: '{n} XP',
  equiv: '≈ {n} reviews',
  conseille: 'recommended',
  niveaux: {
    '200': { nom: 'Stroll', difficulte: 'Easy' },
    '400': { nom: 'Hike', difficulte: 'Steady' },
    '600': { nom: 'Climb', difficulte: 'Tough' },
    '900': { nom: 'Legendary', difficulte: 'Legendary' },
  },
}

export const minutes = {
  titre: 'Minutes per day',
  demain: 'The new pace starts tomorrow.',
  enregistrer: 'Save',
  aria: 'Minutes per day',
  min: 'min',
  valeur: '{n} min',
  rythme: { '5': 'Between two things', '10': 'A good habit', '15': 'To move fast', '20': 'Your current pace', '30': 'To really dive in' },
} as const

export const xpFin = {
  gagnee: 'XP earned',
  rappel: 'Lesson recall passed',
  combo: 'Combo bonus',
  piment: 'Chili bonus',
  moutarde: 'Mustard bonus',
  raifort: 'Horseradish bonus',
  sbiten: 'Sbiten bonus',
  cwikla: 'Ćwikła bonus',
  ail: 'Pickled garlic bonus',
  achari: 'Achari ya embe bonus',
  yuzukosho: 'Yuzu koshō bonus',
  tyrokafteri: 'Tyrokafteri bonus',
  huile: 'Chili oil bonus',
  pimenton: 'Pimentón bonus',
  reduite: 'Reduced XP: already seen today or mastered ({n})',
  erreurs: 'Mistakes ({n})',
  total: 'Total',
  totalXp: '+{n} XP',
  objectif: 'Daily goal',
  surGoal: '{today} / {goal} XP',
  serie: 'Streak',
  jours: { one: '{n} day', other: '{n} days' },
  validee: 'completed today',
  encore: '{n} more XP to complete it',
  comment: 'How XP is calculated →',
  categorie: '{label} ({n})',
}
