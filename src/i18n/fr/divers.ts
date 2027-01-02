// Petits composants partagés : cigogne, feuille de choix, mise à jour, album de skins, aperçu de fête, ouverture.
// (Cigogne.svelte, PickSheet.svelte, UpdatePrompt.svelte, skins/*, home/ProchaineFete.svelte, splash/Ouverture.svelte)
// Noms d'objets, d'accessoires et libellés d'« avec » : au moteur / aux accessoires (PR « messages du moteur »).
export const cigogne = {
  contente: 'La cigogne est contente',
  encourage: 'La cigogne t’encourage',
  surprise: 'La cigogne est surprise',
  fiere: 'La cigogne est fière',
  endormie: 'La cigogne dort',
  triste: 'La cigogne est triste',
  hourra: 'La cigogne lève les ailes pour t’encourager',
  avec: ', avec {x}',
  son: 'son {nom}',
  touche: '{label}. Touche-la pour qu’elle claque du bec.',
} as const

export const pickSheet = {
  fermer: 'Fermer',
} as const

export const updatePrompt = {
  nouvelle: 'Nouvelle version disponible.',
  maj: 'Mettre à jour',
  plusTard: 'Plus tard',
  horsLigne: 'Barza fonctionne maintenant hors-ligne.',
  titre: 'Mise à jour',
  chercher: 'Chercher une mise à jour',
  recherche: 'Recherche…',
  aJour: 'Barza est à jour.',
  horsConnexion: 'Pas de connexion : impossible de vérifier.',
  telechargement: 'La version {version} se télécharge. Reviens dans une minute.',
  bloquee: "La version {version} est en ligne, mais ton téléphone n’arrive pas à l’installer.",
  reparer: 'Réparer l’app',
  gardee: 'Ta progression est gardée.',
  fermer: 'Fermer',
  reparerNote: 'Ta progression est conservée.',
} as const

export const album = {
  over: 'Profil',
  titre: 'Album des fêtes',
  intro: 'Les skins que tu as portés jusqu’au bout : {portes} sur {total}. Chaque fête réussie donne 3 skins, et la même fête les redonne l’année suivante.',
  aGagnerAlt: 'Skin à gagner pour {nom}',
  fini: 'porté {n} fois · {annees}',
  porte: 'porté en ce moment · {left} sur {n}',
  attente: 'dans ton sac',
  aGagner: 'à gagner',
  aGagnerLe: 'à gagner le {quand}',
  anniversaire: 'jour de ton anniversaire',
} as const

export const skinFini = {
  texte: 'a fini sa fête : il rejoint ton album. {nom} reprend son allure habituelle.',
} as const

export const skinsLoot = {
  ligne: '{fr} · pour {nom} · {n} utilisations',
  applique: 'Appliqué',
  plusTard: 'Plus tard',
  note: 'Un toucher garde un skin pour plus tard : il t’attend dans ton sac, sans limite de temps. Le skin ne change que l’apparence de l’objet.',
} as const

export const prochaineFete = {
  titre: 'Prochaine fête',
  mots: { one: '{n} mot à découvrir', other: '{n} mots à découvrir' },
  calendrier: 'Voir le calendrier des fêtes',
} as const

export const ouverture = {
  salutMatin: 'Bonjour, {nom} !',
  salutJour: 'Bonjour, {nom} !',
  salutSoir: 'Bonsoir, {nom} !',
} as const

// Titres de séances et textes du menu de fête construits dans le code (ui/jour/apprendre.ts, ui/suggestions/lancer.ts, ui/conj/state.svelte.ts, Accueil).
export const titresSeance = {
  jourARevoir: 'Session du jour · à revoir',
  jourConjugaison: 'Session du jour · conjugaison',
  quizDe: 'Quiz : {label}',
  motsARevoir: 'mots à revoir',
  quizFete: 'Quiz de {nom}',
} as const

export const menuFete = {
  motsDeLaFete: 'Les mots de la fête',
  apprendre: 'Apprendre',
  grammaireDeFete: 'Grammaire de fête',
  quizDeFete: 'Quiz de fête',
  fiche: 'Fiche culture + 12 exercices',
  quizSous: '10 questions · moitié fête, moitié révisions',
  motsDe: 'mots de {nom}',
  quizCourt: 'quiz de fête',
} as const

export const modesConj = {
  tableau: { label: 'Tableau', sub: '6 personnes' },
  sprint: { label: 'Sprint', sub: '60 secondes' },
  roulette: { label: 'Roulette', sub: 'au hasard' },
  choix: { label: 'Choix du temps', sub: 'en contexte' },
} as const

// Page qui n'a pas pu se charger (chargement-echec.ts).
export const chargement = {
  titre: 'Cette page n’a pas pu se charger.',
  recharger: 'Recharger',
  reparer: 'Réparer l’app',
  gardee: 'Ta progression est gardée.',
  fermer: 'Fermer',
} as const
