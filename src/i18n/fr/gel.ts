// Dégel de la série, fil des 7 jours et calendrier de série.
// (gel/Degel.svelte, gel/FilJours.svelte, calendrier/Serie.svelte)
export const degel = {
  aria: 'Ta série repart',
  // Texte roumain (contenu), gardé ici avec la page.
  kick: 'Seria continuă',
  sr: { one: 'Ta série repart à {n} jour.', other: 'Ta série repart à {n} jours.' },
  sub: { one: 'jour d’affilée', other: 'jours d’affilée' },
  ro: 'Flacăra arde din nou',
  fr: 'Ta flamme repart.',
  continuer: 'Continuer',
} as const

export const filJours = {
  aria: 'Les 7 derniers jours',
} as const

export const serieCal = {
  titre: 'Calendrier',
  over: 'Série',
  jours: '{n} j',
  enCours: 'série en cours',
  record: 'record',
  actifs: { one: 'jour actif ce mois', other: 'jours actifs ce mois' },
  gels: { one: 'gel en réserve', other: 'gels en réserve' },
  moisPrec: 'Mois précédent',
  moisSuiv: 'Mois suivant',
  joursDe: 'Jours de {mois}',
  initiales: 'L M M J V S D',
  etatValide: 'série validée',
  etatActif: 'révisé, moins de {n} XP',
  etatGel: 'sauvé par un gel',
  aujourdhui: 'aujourd’hui',
  prevues: { one: '{n} carte prévue', other: '{n} cartes prévues' },
  fete: 'fête : {nom}',
  legValide: 'Série validée',
  legActif: 'Révisé, moins de {n} XP',
  legGel: 'Gel',
  cartesPrevues: 'Cartes prévues',
  legFete: 'Fête',
  calendrierFetes: 'Calendrier des fêtes',
  ferie: 'jour férié',
  attendra: 'la fête t’attendra ce jour-là',
  rejouer: 'Rejouer',
  ouvrir: 'Ouvrir',
  auj: 'Aujourd’hui · {date}',
  xpGagnee: 'XP gagnée',
  xp: '{n} XP',
  cartesRevisees: 'Cartes révisées',
  exercices: 'Exercices',
  aRevoir: '≈ {n} à revoir',
  aucune: 'aucune pour l’instant',
} as const
