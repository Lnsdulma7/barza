// Review tab.
export const reviser = {
  titre: 'Review',
  vide: {
    titre: 'No cards yet',
    texte: 'The first vocabulary pack (“Family and daily life”) arrives with the next update.',
  },
  maitre: {
    alt: 'The stork teacher from the school',
    debut: { one: '{n} review, ≈ {min} min. We start with the words.', other: '{n} reviews, ≈ {min} min. We start with the words.' },
    lecon: 'Three exercises are enough to keep it in mind.',
    verbes: 'One form to find, one card each.',
    premiere: 'Nothing to review yet: we start with new words.',
    fin: 'Let it rest: your memory works at night too.',
  },
  onglets: { label: 'What to review', mots: 'Words', lecon: 'Lesson', verbes: 'Verbs' },
  paquet: {
    mot: 'What does this mean',
    motProd: 'How do you say',
    lecon: 'Lesson to review',
    indice: 'Think it through, then flip the card.',
    leconIndice: '3 random exercises, ≈ 2 min',
    verbeIndice: 'Say the form in your head, then flip the card.',
    ctaMots: { one: 'Review · {n} word', other: 'Review · {n} words' },
    ctaLecon: 'Review the lesson',
    ctaVerbes: 'Review · {n} verbs',
  },
  premiere: { titre: 'Nothing to review yet', texte: 'Your first words come with “New”. They will come back here at the right time.' },
  fait: { titre: 'All reviewed', demain: { one: 'See you tomorrow for {n} review', other: 'See you tomorrow for {n} reviews' }, repos: 'The next cards come back at the right time.' },
  tuiles: { titre: 'If you still feel like it', nouveaux: 'New', nouveauxSous: { one: '{n} word', other: '{n} words' }, quiz: 'Quiz', quizSous: '10 questions', faibles: 'Weak spots', faiblesSous: { one: '{n} word', other: '{n} words' } },
  memoire: { titre: 'Your memory', solides: 'mastered', enCours: 'in progress', aDecouvrir: 'to discover' },
  voirCartes: { one: 'See my word', other: 'See my {n} words' },
  calendrier: 'Streak calendar',
  cartes: {
    faites: { one: 'Done · {n} card reviewed', other: 'Done · {n} cards reviewed' },
  },
}
