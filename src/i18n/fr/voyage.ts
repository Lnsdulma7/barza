// Voyage : « Ta route », fiche d'étape, récompenses d'étape et de palier, carnet de famille, bandeau d'étape.
// (voyage/Voyage.svelte, Etape.svelte, Recompense.svelte, Allie.svelte, Carnet.svelte, StageStrip.svelte)
export const voyage = {
  titre: 'Ta route',
  sous: 'Sur la piste de {frere}',
  xp: '{n} XP',
  souvenirsAria: 'Souvenirs du frère : {n} sur 8',
  souvenirs: '{n}/8 souvenirs',
  etapeSur: 'Étape {n} sur {total} · {slogan}',
  voir: 'Voir',
  desXp: 'Dès {xp} XP',
  etVaincu: 'et {boss} vaincu',
  noeudAria: '{titre}, {etat}',
  fait: 'fait', bientot: 'bientôt', ferme: 'fermé', ouvert: 'ouvert',
  gagneXp: 'Gagne de l’XP',
  aToi: 'À toi !',
  aGagner: 'À gagner : {souvenir}{suite}',
  etLaRoute: ' et la route de {ville}',
  ecouter: 'Écouter',
  etape: 'L’étape',
  ouvrirCoffre: 'Ouvrir le coffre',
  defier: 'Défier',
  combattre: 'Combattre',
  revanche: 'Revanche d’honneur',
  rejouer: 'Rejouer',
  dejaOuvert: 'Déjà ouvert',
  bientotBouton: 'Bientôt',
  encore: 'Encore {n} XP',
  sessionDuJour: 'Session du jour',
  villeFermee: 'Ville fermée',
  apres: 'Après {boss}',
  alArrivee: 'À l’arrivée',
  souvenirTrouve: 'Souvenir trouvé : {souvenir}',
  ensuite: 'Ensuite : {ville}',
  revenirAria: 'Revenir à ma position',
  profil: 'Profil',
} as const

export const etapeVoyage = {
  sur: 'Le voyage · étape {n}',
  seDebloque: 'Cette étape se débloque à {xp} XP.',
  parle: '{nom} parle',
  agePlace: '{nom} · {age}',
  debloqueA: 'Débloqué à {ville}',
  sac: 'Sac de voyage',
  accessoireCigogne: 'accessoire de la cigogne',
  debloque: 'débloqué',
  dansCarnet: '{prenom} dans ton carnet de famille',
  ficheRepliques: 'sa fiche et ses répliques',
  boss: 'Boss : {nom}',
  ouvert: 'ouvert',
  bientot: 'bientôt',
  phase5: 'phase 5',
  inconnue: 'Étape inconnue',
} as const

export const recompense = {
  nouvelleEtape: 'Nouvelle étape',
  etapeSur: 'Étape {n} sur {total} · {xp} XP',
  nicuAlt: 'Nea Nicu, content',
  /** Réplique de Nea Nicu en roumain (contenu de la langue apprise). */
  nicuRo: 'Am ajuns la {ville}! Coborâți, vă rog.',
  nicuFr: 'On est arrivés à {ville} ! Descendez, s’il vous plaît.',
  nicuAria: 'Écouter Nea Nicu',
  nicuQui: 'Nea Nicu, chauffeur de rutieră',
  sac: 'Sac de voyage',
  sacNote: '· nouvel accessoire pour la cigogne',
  rejoint: '· rejoint ton carnet de famille',
  decouvrir: 'Découvrir {ville}',
  plusTard: 'Plus tard',
  nouveauPalier: 'Nouveau palier',
  validees: 'Tu as validé {done} des {total} « je peux » de {niveau} et gagné plus de {xp} XP.',
  prochain: 'Prochain palier · {palier}',
  jePeux: '{needed} « je peux » de {niveau}',
  aujourdhui: '({n} aujourd’hui)',
  xp: '{n} XP',
  continuer: 'Continuer',
} as const

export const allie = {
  carnet: 'Carnet de famille',
  rencontre: 'Rencontré à {ville}',
  facon: 'Façon de parler',
  grammaire: 'Grammaire travaillée avec',
  sujets: 'Sujets',
  repliques: 'Répliques',
  relire: 'Répliques à faire relire par un natif',
  relireMd: ' (tournures moldaves)',
  pasRencontre: 'Pas encore rencontré',
} as const

export const carnetFamille = {
  titre: 'Carnet de famille',
  intro: 'Les gens que tu rencontres en route. Touche une fiche pour sa présentation, sa façon de parler et ses répliques, avec l’audio.',
  etapeVille: 'Étape {n} · {ville}',
} as const

export const stageStrip = {
  aria: 'Étape {n}, {ville} : ouvrir le voyage',
  etape: 'Étape {n}',
  avant: '{xp} XP avant {ville}',
  boutVoyage: 'Bout du voyage',
  boutVoyageMin: 'bout du voyage',
  titreVille: 'Étape {n} · {ville}',
} as const

/** Films des villes (villes/FilmVille.svelte), étiquette de la tuile de l’accueil et « Revoir l’histoire ». */
export const filmsVille = {
  aria: 'L’histoire : {ville}',
  etape: 'Étape {n}',
  retrouvailles: 'Les retrouvailles',
  passer: 'Passer',
  sac: 'Sac de voyage débloqué',
  rejoint: '{nom} rejoint ton carnet',
  nouvelleVille: 'Nouvelle ville',
  nouvelleHistoire: 'Nouvelle histoire',
  voirHistoire: 'Voir l’histoire',
  tuileAria: '{annonce}, {ville} : voir l’histoire',
  revoir: 'Revoir l’histoire',
  revoirFin: 'Revoir les retrouvailles',
} as const
