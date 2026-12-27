// Grammar exercise session: lesson, recall, boss.
export const gramSession = {
  preparation: 'Preparing the exercises…',
  vide: { titre: 'No exercise', texte: 'This lesson has no exercises yet.' },
  fin: {
    rappel: 'Refresher finished',
    acquise: 'Lesson mastered',
    terminee: 'Lesson finished',
    reussites: { one: '{n} correct out of {total} on the first try', other: '{n} correct out of {total} on the first try' },
  },
  bilan: {
    tientBien: 'The rule is holding well.',
    presque: 'Almost: the rule will come back a bit sooner.',
    vite: 'It will come back soon: re-read the rule if needed.',
    prochainRappel: 'Next reminder {quand}.',
    acquise: 'You got at least {pct}% of the exercises right: the lesson is mastered.',
    reviendra: 'It will come back in “To review” {quand}, as 3 exercises.',
    pasAcquise: 'You need {pct}% correct on the first try to master the lesson. Re-read the rule, then try again: only your last answer to each exercise counts.',
  },
  date: { plusTard: 'later today', le: 'on {date}' },
  boutons: {
    relire: 'Re-read the lesson',
    continuerConj: 'Continue: conjugation',
    refaire: 'Redo the exercises',
    accueil: 'Back to home',
  },
  quitterLabel: 'Quit the exercises',
  deuxiemeEssai: 'second try',
  bienVu: 'Well spotted!',
  tuAsTouche: 'You tapped',
  phraseCorrigee: 'Corrected sentence',
  diacritiques: 'Correct, but watch the diacritics (ă, â, î, ș, ț).',
  revoirRegle: 'Review the rule',
  reviendra: 'This exercise will come back at the end of the series.',
  quitter: {
    titre: 'Quit the exercises?',
    gardees: 'Your answers are kept: they count towards the lesson’s status.',
  },
}
