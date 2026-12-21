// Messages du moteur (1/n) : titres de correction, types et consignes de quiz, thèmes, libellés du fil des jours, protections d'objets.
// (engine/praise.ts, engine/quiz.ts, engine/celebration.ts, ui/objets/session.svelte.ts)
// Les formules « Bine ! » et « Foarte bine ! » sont du roumain (contenu) : elles gardent une clé et un marqueur `lang`.
export const praise = {
  juste1: 'Juste !',
  juste2: 'Bravo !',
  juste3: 'Bien joué !',
  juste4: 'Exact !',
  juste5: 'C’est ça !',
  juste6: 'Très bien !',
  juste7: 'Parfait !',
  bine: 'Bine!',
  foarteBine: 'Foarte bine!',
  presque1: 'Presque juste',
  presque2: 'À un accent près',
  presque3: 'Juste, sauf les accents',
  rate1: 'Pas tout à fait',
  rate2: 'Pas encore',
  rate3: 'Pas cette fois',
  rate4: 'Raté, ça viendra',
  rate5: 'On y reviendra',
  rate6: 'Presque… mais non',
  abandon1: 'Voici la réponse',
  abandon2: 'Retiens celle-ci',
  abandon3: 'On l’apprend maintenant',
  excellent: 'Excellent !',
} as const

export const quizTypes = {
  qcmRec: 'QCM roumain → français',
  qcmProd: 'QCM français → roumain',
  taper: 'Traduction à taper',
  trous: 'Phrase à trous',
  ordre: 'Mots dans l’ordre',
  consigneExpression: 'Que veut dire cette expression ?',
  consigneMot: 'Que veut dire ce mot ?',
  consigneRoumain: 'Comment dit-on en roumain ?',
  consigneTaper: 'Traduis en roumain',
  consigneTrous: 'Complète la phrase',
  consigneOrdre: 'Remets les mots dans l’ordre',
} as const

export const themes = {
  famille: 'Famille',
  politesse: 'Politesse',
  repas: 'Repas',
  marche: 'Au marché',
  transport: 'Transports',
  travail: 'Travail',
  sport: 'Sport',
  sante: 'Santé',
  quotidien: 'Quotidien',
  pointsFaibles: 'Mes points faibles',
} as const

export const filJoursMoteur = {
  dimanche: 'dimanche',
  lundi: 'lundi',
  mardi: 'mardi',
  mercredi: 'mercredi',
  jeudi: 'jeudi',
  vendredi: 'vendredi',
  samedi: 'samedi',
  aujourdhui: 'aujourd’hui',
  aValider: 'à valider',
  validee: 'série validée',
  gel: 'sauvé par un gel',
  pasDeSerie: 'pas de série',
  jourEtat: '{jour}, {etat}',
  serieDemain: 'Ta série commence aujourd’hui. Demain, on vise le 2e jour.',
  serieSuite: '{n} jours d’affilée. Demain, on vise le {suivant}e.',
} as const

export const objetsMoteur = {
  tempsEcoule: 'Temps écoulé : ça compte comme une erreur.',
  bouclier: 'Le bouclier te protège : aucun cœur perdu.',
  lanterne: 'Lanterne : pas de cœur perdu sur cette question.',
  fer: 'Erreur annulée par le fer à cheval : aucun cœur perdu. La carte repart quand même en révision.',
} as const
