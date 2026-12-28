// Profile and its sub-screens: Profile, Statistics, CEFR goals, Settings, and small progress components.
export const periodes = { '7j': '7 days', '30j': '30 days', tout: 'All' }

export const competences = {
  conversation: 'Conversation',
  ecoute: 'Listening',
  lecture: 'Reading',
  ecrit: 'Writing',
}

export const profil = {
  accueil: 'Home',
  reglagesAria: 'Settings and backup',
  nom: 'Léo',
  serie: 'streak',
  jours: '{n} d',
  record: 'record {n}',
  gels: { one: '{n} freeze', other: '{n} freezes' },
  serieAria: { one: '{jours}-day streak, record {record}, {n} freeze: open the calendar', other: '{jours}-day streak, record {record}, {n} freezes: open the calendar' },
  xp: 'XP',
  motsVus: 'words seen',
  maitrises: { one: '{n} mastered', other: '{n} mastered' },
  motsVusAria: '{vus} words seen, {maitrises} of them mastered: see the list',
  carnet: 'My notebook',
  stats: { titre: 'My progress', sous: "Mastered words, points to strengthen, practice time" },
  cecr: { titre: 'CEFR goals', sous: '{done} of {total} “I can” at {niveau}', sousVide: 'What I can do' },
  erreurs: {
    titre: 'Mistake log',
    sous: { one: '{n} point to work on', other: '{n} points to work on' },
    rien: 'Nothing to work on over 30 days',
    sousVide: 'Mistakes, by point',
  },
  succes: { titre: 'Achievements', sous: 'Embroidered badges, bronze, silver, gold' },
  records: { titre: 'My records', sous: 'Your ghost, by exercise' },
  famille: {
    titre: 'Family notebook',
    sous: { one: '{n} ally out of {total}', other: '{n} allies out of {total}' },
    sousVide: 'The people met along the way',
  },
  fetes: { titre: 'Holidays', sous: 'Calendar and keepsakes' },
  album: { titre: 'Holiday album', sous: 'Holiday skins worn and to earn' },
  coeurs: {
    titre: 'Hearts and items',
    sous: { one: '{n} heart out of {base}', other: '{n} hearts out of {base}' },
    prochain: ' · +1 at {heure}',
    sousVide: 'Your bag',
  },
  lei: { titre: 'My lei', sous: '{n} lei · how to earn more' },
  reglages: { titre: 'Settings and backup', sous: 'Goal, sounds, reminders, export' },
}

export const stats = {
  titre: 'My progress',
  periode: 'Period',
  gagnes: {
    one: '{n} more word mastered',
    other: '{n} more words mastered'
  },
  acquis: {
    one: '{n} word mastered',
    other: '{n} words mastered'
  },
  acquisDepuis: {
    one: '{n} word mastered since {mois}',
    other: '{n} words mastered since {mois}'
  },
  aucun: 'Your first mastered word is on its way',
  surMots: {
    one: 'Out of {n} {cible} word. A mastered word is one that sticks.',
    other: 'Out of {n} {cible} words. A mastered word is one that sticks.'
  },
  etatsAria: '{nouvelles} to discover, {enCours} in progress, {maitrisees} mastered',
  maitrises: 'mastered',
  enCours: 'in progress',
  aDecouvrir: 'to discover',
  controle: 'Your test',
  controleJours: {
    one: 'Test tomorrow',
    other: 'Test in {n} days'
  },
  controleAujourdhui: 'Test today',
  notions: {
    one: '{n} topic on the list',
    other: '{n} topics on the list'
  },
  renforcer: 'To strengthen',
  erreurs: {
    one: '{n} mistake',
    other: '{n} mistakes'
  },
  semaine: 'Your last 7 days',
  mois: 'Your last 30 days',
  parMois: 'Your mastered words, month by month',
  joursActifs: {
    one: 'active day',
    other: 'active days'
  },
  sessions: {
    one: 'session',
    other: 'sessions'
  },
  joursAria: '{actifs} active days out of {total}',
  temps: 'Your practice time',
  dePratique: 'of practice',
  minutes: '{n} min',
  heures: '{h} h {m}',
  activite: {
    exercices: 'Exercises',
    revisions: 'Reviews',
    lecture: 'Reading'
  },
  tempsVide: 'No practice in this period yet. A 5-minute session is enough to start.',
  memoire: 'Your memory',
  retenus: 'of words remembered when they come back.',
  memoireVide: 'No card has come due yet.',
  avant7: 'The 7 days before: {pct}.',
  avant30: 'The 30 days before: {pct}.',
  debuts: 'Since you started.',
  depuisDebut: 'since the start',
  surPeriode: 'over {periode}'
} as const

export const infoSheet = {
  retention: 'Retention',
  arrivees: { one: '{n} card came due', other: '{n} cards came due' },
  retrouvees: { one: '{n} recalled', other: '{n} recalled' },
  retentionVide: 'no card has come due yet',
  retentionResume: '{periode} · {detail}',
  cestQuoiTitre: 'What is it?',
  cestQuoi: 'Of the cards you already knew and that came back on their scheduled date, the share you recalled (Hard, Good or Easy) rather than missed (Again). New cards and quizzes are not part of this figure.',
  aQuoiTitre: 'What is it for?',
  aQuoiAvant: 'It is the real thermometer of your long-term memory. The app sets the intervals to aim for ',
  aQuoiPct: '90%',
  aQuoiApres: ': high enough for you to remember, low enough not to make you review too often.',
  echelleBien: '85 to 95%',
  echelleBienTexte: ' · all is well',
  echelleBas: 'Under 80%',
  echelleBasTexte: ' · too many new words at once, or poorly worded cards (check the weak spots)',
  echelleHaut: 'Close to 100%',
  echelleHautTexte: ' · normal at first; over time, you could take on more new words',
  peuDeCartes: 'With few cards, the figure moves a lot: it becomes reliable after about a hundred reviews.',
  etatsTitre: 'Words by status',
  mots: { one: '{n} word', other: '{n} words' },
  etatsIntro: 'Each word in your packs goes through three stages. The bar shows where your {mots} stand.',
  pasVus: 'Not seen yet',
  pasVusTexte: 'Never reviewed. They arrive gradually in your reviews, at the pace of the day’s new words.',
  enCours: 'In progress',
  enCoursTexte: 'Already seen, still fragile: they come back often, a few days apart.',
  maitrises: 'Mastered',
  maitrisesTexte: 'Your memory holds them for at least 3 weeks (interval of 21 days or more). They rarely come back.',
  suspendus: 'The {n} suspended words are not counted.',
  suspendusAucun: 'Suspended words are not counted.',
  redevient: ' A mastered word you miss goes back to “in progress”.',
  voirMots: 'See the words already seen in My cards',
  compris: 'Got it',
}

export const cecr = {
  titre: 'CEFR goals',
  sousTitre: 'What I can do, level by level',
  niveau: 'Level',
  validePar: 'validated by the app',
  critere: '{pct}% of the “{theme}” words mastered',
  cochePar: 'ticked by me',
  autoCoche: 'the app ticks it at {ratio}% of the “{theme}” words mastered · today {now}%',
  pied: 'The app ticks a goal when the related exercises are passed; for now, only vocabulary themes can be measured, the others will come with grammar, stories and role plays. You can also tick or untick yourself: the app never overrides your choice.',
}

export const reglages = {
  titre: 'Settings',
  langue: 'App language',
  langueApprise: 'I want to learn',
  langueAppriseAria: 'Language you learn (the app reloads)',
  langueAppriseApercu: 'Preview: in English, only Review, Quiz and Grammar are available. The rest stays in Romanian.',
  langueAppriseRecharge: 'Changing language reloads the app. Your progress is kept.',
  langueChange: 'Changing language…',
  langueAria: 'Interface language (the app reloads)',
  objectif: 'Daily goal',
  objectifVal: '{n} XP',
  sons: 'Sounds',
  musique: 'Mini-game music',
  volume: 'Music volume',
  themeAuto: 'Automatic theme',
  ville: 'Sun city',
  villeAria: 'City for sunrise and sunset',
  vibrations: 'Vibrations',
  silencieux: 'No listening',
  silencieuxAide: 'Listening exercises are skipped automatically: no XP, no heart lost, no streak broken. The app’s sounds don’t change.',
  reduire: 'Reduce animations',
  themeAutoNote: 'Ivory from dawn to evening twilight, Embroidery at night, calculated on your phone (no network). It replaces the worn theme while it is on.',
  prononciation: 'Pronunciation: your phone’s Romanian voice. It has the standard Romanian accent, not the Moldovan one.',
  rappels: 'Reminders',
  rappelsDiscrets: 'Gentle reminders',
  pasInstallee: 'Only available in the app installed with Chrome. Here, the app is open in a tab (or another browser).',
  bloquees: 'The app’s notifications are blocked. To allow them: Android Settings › Apps › Barza › Notifications.',
  actifs: 'On.',
  dernierRappel: 'Last reminder: {quand}.',
  aucunPourLInstant: 'none yet',
  le: 'on {date}',
  chromeDecide: 'Chrome decides the timing: sometimes one a day, sometimes none for several days. The more you open the app, the more slots Chrome gives it. No reminders at night (10 pm – 8 am).',
  exemple: 'See an example reminder',
  desactives: 'Off. If you turn them on, Chrome picks the moment itself, with no fixed time. At most one reminder a day, and only if there are cards to review and you haven’t opened the app yet that day.',
  sauvegarde: 'Backup',
  donnees: 'Your data stays on this phone. Export it from time to time.',
  exporter: 'Export my backup',
  importer: 'Import a backup',
  exportee: 'Backup exported.',
  importee: 'Backup imported: {cartes} cards, {revisions} reviews.',
  apercu: 'Backup from {date}: {cartes} cards, {revisions} reviews, {xp} XP. It will replace your current progress (exported just before, for safety).',
  remplacer: 'Replace',
  sauvegardeEchec: "Backup not shared: nothing was replaced. Try again.",
  sauvegardeVerifier: "Your current progress was just shared: check the file is saved, then tap “Replace” a second time.",
  exportEchec: "Export failed. Try again: your data stays on this phone.",
  annuler: 'Cancel',
  stockage: 'Protected storage:',
  inconnu: 'unknown',
  oui: 'yes',
  non: 'no',
  demander: 'ask for it',
  niveau: 'Level',
  refaireTest: 'Retake the placement test',
  faireTest: 'Take the placement test',
  version: 'Barza {version}',
}
