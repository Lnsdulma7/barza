// Succès, badges de fin d'exercice, fantôme (records) et mărțișor.
// (succes/Succes.svelte, BadgesFin.svelte, DuelFin.svelte, FantomeChip.svelte, Records.svelte, Martisor.svelte)
export const succes = {
  titre: 'Succès',
  badges: { one: '{n} badge sur {total}', other: '{n} badges sur {total}' },
  detail: '16 succès × bronze, argent, or · 10, 25 ou 50 lei chacun · {lei} lei gagnés',
  progression: '{v} / {next} {mesure}',
  termine: 'Terminé · {v} {mesure}',
  auNiveau: 'Au niveau {niveau} : {accessoire}',
  calcul: 'Calcul des succès…',
  badgeAlt: 'Badge {nom}',
  encore: '{v} / {next} {mesure} · encore {reste} pour {niveau}',
  niveauSeuil: '{niveau} · {seuil} {mesure}',
  pourBarza: '+ {nom} pour Barza',
  obtenu: 'Obtenu le {date}',
  sansXp: 'Les succès ne rapportent pas d’XP : ils comptent ce que tu sais, pas le temps passé.',
  fermer: 'Fermer',
  lei: '+{n} lei',
} as const

export const badgesFin = {
  nouveau: 'Nouveau badge',
  alt: 'Badge {nom}, {niveau}',
  titre: '{nom} · {niveau}',
  seuil: '{n} {mesure}',
  nouvelAccessoire: 'Nouvel accessoire, rangé dans le vestiaire.',
  portee: 'Portée par Barza',
  porter: 'La porter maintenant',
} as const

export const duelFin = {
  battu: 'Fantôme battu !',
  tient: 'Le record tient encore',
  nouveauRecord: 'Nouveau record : le fantôme rejouera celui-ci la prochaine fois.',
  devant: {
    one: 'Tu étais devant jusqu’à la question {until}. Il reste {n} point pour le battre.',
    other: 'Tu étais devant jusqu’à la question {until}. Il reste {n} points pour le battre.',
  },
  reste: {
    one: 'Il reste {n} point pour battre ton record du {date}.',
    other: 'Il reste {n} points pour battre ton record du {date}.',
  },
  aujourdhui: 'Aujourd’hui',
  contre: 'contre',
  fantome: 'Fantôme (record)',
  parQuestion: 'Question par question',
  stripAria: {
    one: '{n} question sur {total} devant ou à égalité',
    other: '{n} questions sur {total} devant ou à égalité',
  },
  legende: 'Ocre : tu étais devant ou à égalité · bleu-gris : le fantôme menait.',
} as const

export const fantomeChip = {
  aria: 'Défi fantôme : toi {me}, fantôme {gh}, {etat}',
  duel: 'Toi {me} · fantôme {gh} · {etat}',
  record: 'Fantôme : ton record {score}',
} as const

export const records = {
  titre: 'Mes records',
  intro: 'Chaque record devient ton fantôme sur ce type d’exercice (8 questions ou plus). Les révisions n’ont pas de fantôme : pas de chrono.',
  quiz: 'Quiz',
  grammaire: 'Leçons et rappels de grammaire',
  conjugaison: 'Conjugaisons',
  le: 'le {date} · {n} questions',
  aucun: 'Pas encore de record',
  sprint: 'Sprint de conjugaison',
  sprintSous: 'bonnes réponses en 60 s',
} as const

export const martisor = {
  aria: 'Un mărțișor pour Barza',
  kicker: '1er mars · Mărțișor',
  titre: 'Un mărțișor pour Barza',
  voeux: '„La mulți ani de Mărțișor!”',
  texte: 'Le cordon rouge et blanc fête l’arrivée du printemps. On l’offre le 1er mars et on le porte tout le mois.',
  porter: 'Le porter ce mois-ci',
  plusTard: 'Plus tard',
} as const
