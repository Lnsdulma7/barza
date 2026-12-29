// Textes du moteur des suggestions, du rappel quotidien, des encouragements (étiquette) et du duel contre le fantôme.
// Les répliques `ro` des alliés et de Barza sont du contenu d'apprentissage.
export const rappelsMoteur = {
  laGrammaire: 'la grammaire',
  whyGram: '{n} erreurs sur « {titre} » cette semaine.',
  whyConj: '{miss} ratés sur {total} au {temps} cette semaine.',
  whyQuiz: '{n} mots de « {theme} » ratés ou en retard.',
  whyOral: 'Pas de répétition à voix haute depuis {n} jours.',
  defi: {
    devinettePl: 'Devinette : mój, moja ou moje ?',
    apresMidiPl: 'Que fais-tu cet après-midi ?',
    gram: { cat: 'Grammaire', ro: 'Puiule, al cui e cojocul ăsta?', fr: 'Mon petit, à qui est ce manteau ?', cta: 'Revoir la leçon' },
    conj: { cat: 'Conjugaison', ro: 'Ce făceai ieri la ora asta?', fr: 'Que faisais-tu hier à cette heure-ci ?', cta: 'Sprint de conjugaison' },
    quiz: { cat: 'Quiz', ro: 'Hai, zece întrebări, repede!', fr: 'Allez, dix questions, vite !', cta: 'Quiz ciblé' },
    oral: { cat: 'Oral', ro: 'Ascultă bine și repetă cu voce tare!', fr: 'Écoute bien et répète à voix haute !', cta: 'Répéter à voix haute' },
  },
  carteARevoir: { one: '{n} carte à revoir', other: '{n} cartes à revoir' },
  corps: 'Quand tu veux, ça prend 5 minutes.',
  duel: { devant: 'tu mènes', egalite: 'à égalité', derriere: 'le fantôme mène' },
  tagFin: 'Presque au bout',
  tagReste: { one: 'Plus qu’une question', other: 'Plus que {n} questions' },
} as const
