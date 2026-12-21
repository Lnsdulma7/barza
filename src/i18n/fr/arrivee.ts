// Pages plein écran à l'ouverture : retour, gel utilisé, série, cap de mots, revanche d'un verbe.
// (arrivee/Arrivee.svelte, RetourPage.svelte, GelPage.svelte, SeriePage.svelte, CapPage.svelte, RevanchePage.svelte)
export const arrivee = {
  pageAria: 'Page {n} sur {total}',
  passerAria: 'Passer les pages d’arrivée',
  toutPasser: 'Tout passer',
} as const

export const retourPage = {
  a: { ov: 'De retour au nid', ro: 'Bine ai revenit !', fr: 'Bon retour !', sb: 'On reprend en douceur, avec des mots que tu connais déjà.' },
  b: { ov: 'Ça faisait un moment', ro: 'Mi-a fost dor de tine !', fr: 'Tu m’as manqué !', sb: 'Tes mots t’ont attendu : aucun ne s’est perdu.' },
  c: { ov: 'Le nid t’attendait', ro: 'Totul e la locul lui.', fr: 'Tout est à sa place.', sb: 'On repart tranquillement : quelques cartes, et c’est tout.' },
  cartes: { one: '{n} carte que tu connais déjà', other: '{n} cartes que tu connais déjà' },
  reprendre: 'Reprendre en douceur',
  revisions: 'Voir mes révisions',
  plusTard: 'Plus tard',
} as const

export const capPage = {
  c25: 'Douăzeci și cinci de cuvinte !',
  c50: 'Cincizeci de cuvinte !',
  c100: 'O sută de cuvinte !',
  c250: 'Două sute cincizeci de cuvinte !',
  c500: 'Cinci sute de cuvinte !',
  c1000: 'O mie de cuvinte !',
  autre: '{n} de cuvinte !',
  themeRo: 'Ai stăpânit tema !',
  maitrises: 'maîtrisés',
  motsAppris: 'mots appris',
  themeMaitrise: 'Thème maîtrisé',
  capFranchi: 'Cap franchi',
  altitude: 'La cigogne prend de l’altitude',
  maitrisesTotal: 'mots maîtrisés en tout',
  dejaMaitrises: 'déjà maîtrisés',
  prochainCap: 'prochain cap',
  voirMots: 'Voir mes mots',
  plusTard: 'Plus tard',
} as const

export const gelPage = {
  gelUtilise: 'Gel utilisé',
  deuxGels: 'Deux gels utilisés',
  nGels: '{n} gels utilisés',
  titreRo: 'Seria ta e la adăpost',
  titreFr: 'Ta série est à l’abri',
  veillePl: 'Des gels ont veillé sur ta série.',
  veilleSg: 'Ton gel a veillé sur ta série.',
  suite: 'Fais tes {seuil} XP aujourd’hui et la glace cassera : ta flamme repartira à {next}.',
  sr: { one: 'Ta série de {n} jour est gelée, donc protégée.', other: 'Ta série de {n} jours est gelée, donc protégée.' },
  continuer: 'On continue',
  plusTard: 'Plus tard',
} as const

export const seriePage = {
  kicker: 'Série · palier',
  jours: 'jours d’affilée',
  semaineAria: 'Les 7 derniers jours',
  gelAlt: 'gel',
  auj: 'Auj.',
  total: '{n} jours',
  auTotal: 'au total',
  record: 'record :',
  gelsUtilises: '· {n} gel utilisé',
  continuer: 'On continue',
  plusTard: 'Plus tard',
} as const

export const revanchePage = {
  resistance: 'Résistance',
  kicker: 'Revanche · {temps}',
  titre1: 'Ce verbe te résistait.',
  titre2: 'Plus maintenant.',
  sous: 'Réussi deux fois, deux jours différents.',
  fiche: 'Voir la fiche du verbe',
  plusTard: 'Plus tard',
} as const
