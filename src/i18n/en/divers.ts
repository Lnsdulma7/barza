// Small shared components: stork, choice sheet, update, skin album, staircase, holiday preview, splash.
export const cigogne = {
  contente: 'The stork is happy',
  encourage: 'The stork is cheering you on',
  surprise: 'The stork is surprised',
  fiere: 'The stork is proud',
  endormie: 'The stork is asleep',
  triste: 'The stork is sad',
  hourra: 'The stork raises its wings to cheer you on',
  avec: ', with {x}',
  son: 'a {nom}',
  touche: '{label}. Tap it to make it clack its beak.',
}

export const pickSheet = {
  fermer: 'Close',
}

export const updatePrompt = {
  nouvelle: 'New version available.',
  maj: 'Update',
  plusTard: 'Later',
  horsLigne: 'Barza now works offline.',
  titre: 'Update',
  chercher: 'Check for updates',
  recherche: 'Checking…',
  aJour: 'Barza is up to date.',
  horsConnexion: "No connection: can’t check.",
  telechargement: 'Version {version} is downloading. Come back in a minute.',
  bloquee: "Version {version} is online, but your phone can’t install it.",
  reparer: 'Repair the app',
  gardee: 'Your progress is kept.',
  fermer: 'Close',
  reparerNote: 'Your progress is kept.',
}

export const album = {
  over: 'Profile',
  titre: 'Holiday album',
  intro: 'The skins you wore to the end: {portes} out of {total}. Each holiday completed gives 3 skins, and the same holiday gives them again the next year.',
  aGagnerAlt: 'Skin to earn for {nom}',
  fini: 'worn {n} times · {annees}',
  porte: 'worn right now · {left} of {n}',
  attente: 'in your bag',
  aGagner: 'to earn',
  aGagnerLe: 'to earn on {quand}',
  anniversaire: 'your birthday',
}

export const skinFini = {
  texte: 'has finished its holiday: it joins your album. {nom} goes back to its usual look.',
}

export const skinsLoot = {
  ligne: '{fr} · for {nom} · {n} uses',
  applique: 'Applied',
  plusTard: 'Later',
  note: 'A tap keeps a skin for later: it waits in your bag, with no time limit. The skin only changes how the item looks.',
}

export const prochaineFete = {
  titre: 'Next holiday',
  mots: { one: '{n} word to discover', other: '{n} words to discover' },
  calendrier: 'See the holiday calendar',
}

export const ouverture = {
  salutMatin: 'Good morning, {nom}!',
  salutJour: 'Good afternoon, {nom}!',
  salutSoir: 'Good evening, {nom}!',
}

// Session titles and holiday menu texts built in the code.
export const titresSeance = {
  jourARevoir: 'Daily session · to review',
  jourConjugaison: 'Daily session · conjugation',
  quizDe: 'Quiz: {label}',
  motsARevoir: 'words to review',
  quizFete: '{nom} quiz',
}

export const menuFete = {
  motsDeLaFete: 'The words of the holiday',
  apprendre: 'Learn',
  grammaireDeFete: 'Holiday grammar',
  quizDeFete: 'Holiday quiz',
  fiche: 'Culture page + 12 exercises',
  quizSous: '10 questions · half holiday, half reviews',
  motsDe: '{nom} words',
  quizCourt: 'holiday quiz',
}

export const modesConj = {
  tableau: { label: 'Table', sub: '6 persons' },
  sprint: { label: 'Sprint', sub: '60 seconds' },
  roulette: { label: 'Roulette', sub: 'at random' },
  choix: { label: 'Tense choice', sub: 'in context' },
}

// Page qui n'a pas pu se charger (chargement-echec.ts).
export const chargement = {
  titre: 'This page could not load.',
  recharger: 'Reload',
  reparer: 'Repair the app',
  gardee: 'Your progress is kept.',
  fermer: 'Close',
} as const
