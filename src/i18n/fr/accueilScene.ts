// Écran d'encouragement, blocs de leçon et scène d'accueil (feu, étang, plage…).
// (EncouragementPage.svelte, LeconBlocs.svelte, home/FeuDeCamp.svelte)
// Les paires « roumain / français » des réactions de Barza sont du contenu : elles restent ici, avec la page.
// Étiquette « Plus que 3 questions » (encouragementTag) et bulle de saison (SAISON_BULLE) : au moteur.
export const encouragement = {
  bulle: 'Allez, encore un peu\u00a0!',
  /** Pendu tête en bas au bout d’un élastique. */
  bulleElastique: 'Tu tiens le bon bout\u00a0!',
  /** Il montre de l’aile le drapeau d’arrivée. */
  bulleDrapeau: 'L’arrivée est juste là\u00a0!',
  continuer: 'On continue !',
} as const
export type EncouragementTraduit = Record<keyof typeof encouragement, string>

export const leconBlocs = {
  ecouter: 'Écouter',
  idee: 'L’idée',
  vraieVie: 'Dans la vraie vie · {lieu}',
  pasAPas: 'Pas à pas',
  petitTest: 'Petit test :',
  voirReponse: 'Voir la réponse',
  aRetenir: 'À retenir',
  motGrammaire: 'Mot de grammaire',
  compris: 'J’ai compris',
} as const

export const feuDeCamp = {
  aria: '{scene}, {moment}, {saison}',
  saisonPrintemps: 'au printemps',
  saisonEte: 'en été',
  saisonAutomne: 'en automne, sous les feuilles qui tombent',
  saisonHiver: 'en hiver, sous la neige',
  momentAube: 'à l’aube',
  momentJour: 'en plein jour',
  momentSoir: 'au crépuscule',
  momentNuit: 'la nuit',
  sceneFeu: 'Barza près du feu',
  sceneEtangGele: 'Barza au bord de l’étang gelé, avec un cygne pris dans la glace',
  sceneEtangPluie: 'Barza au bord de l’étang, sous la pluie',
  scenePlage: 'Barza sur la plage, avec un crabe et des coquillages',
  sceneEtangAutomne: 'Barza au bord de l’étang en automne, avec des feuilles sur l’eau et un canard',
  sceneLavandes: 'Barza dans un champ de lavandes, avec un papillon',
  sceneChasse: 'Barza au milieu des cigognes qui pêchent dans un étang rose, au coucher du soleil',
  sceneEcole: 'Barza observe une leçon à l’école des cigognes, en forêt, distrait par un papillon',
  touche: 'Barza. Touche-la pour qu’elle réagisse.',
  objectifAtteint: 'Objectif atteint ✓',
  xpDuJour: 'XP du jour',
  surXp: '/ {goal} XP',
  pied: 'Tes prochains succès comptent quand même dans ta progression.',
} as const

// Réactions de Barza quand on la touche (roumain + traduction française).
export const feuReactions = {
  gadili: { ro: 'Mă gâdili!', en: 'You’re tickling me!', fr: 'Tu me chatouilles !', es: '¡Me haces cosquillas!' },
  au: { ro: 'Au!', en: 'Ouch!', fr: 'Aïe, pas si fort !', es: '¡Ay!' },
  fraza: { ro: 'Încă o frază?', en: 'One more sentence?', fr: 'Encore une phrase ?', es: '¿Otra frase más?' },
  feu: { ro: 'Ce bine e lângă foc!', en: 'It’s so nice by the fire!', fr: 'Qu’on est bien près du feu !', es: '¡Qué bien se está junto al fuego!' },
  etangGele: { ro: 'Gheața e tare!', en: 'The ice is solid!', fr: 'La glace est solide !', es: '¡El hielo es fuerte!' },
  etangPluie: { ro: 'Ce frumos plouă!', en: 'How lovely the rain is!', fr: 'Qu’il pleut joliment !', es: '¡Qué bonito llueve!' },
  plage: { ro: 'Ce cald e nisipul!', en: 'The sand is so warm!', fr: 'Que le sable est chaud !', es: '¡Qué caliente está la arena!' },
  etangAutomne: { ro: 'Câte frunze!', en: 'So many leaves!', fr: 'Que de feuilles !', es: '¡Cuántas hojas!' },
  lavandes: { ro: 'Ce bine miroase levănțica!', en: 'The lavender smells so good!', fr: 'Que la lavande sent bon !', es: '¡Qué bien huele la lavanda!' },
  chasse: { ro: 'Ce frumos apune soarele!', en: 'What a beautiful sunset!', fr: 'Que le coucher de soleil est beau !', es: '¡Qué bonita puesta de sol!' },
  ecole: { ro: 'Uite, un fluture!', en: 'Look, a butterfly!', fr: 'Regarde, un papillon !', es: '¡Mira, una mariposa!' },
} as const
