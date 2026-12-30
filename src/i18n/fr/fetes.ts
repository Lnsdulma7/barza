// Fêtes : calendrier, fiche d'une fête, carte de l'accueil, fin de fête, grammaire de fête et page « jour de fête ».
// (fetes/Calendrier.svelte, Fete.svelte, FeteCard.svelte, FeteFin.svelte, FeteGram.svelte, FeteJour.svelte)
export const calendrierFetes = {
  titre: 'Calendrier des fêtes',
  sous: 'Fêtes moldaves et anniversaires',
  sousEs: 'Fêtes d’Espagne et anniversaires',
  sousDe: 'Fêtes d’Allemagne et anniversaires',
  noteDe: 'Les fêtes viennent d’Allemagne. Pâques et le carnaval changent de date chaque année ; l’ouverture du Oktoberfest varie entre le 16 et le 22 septembre.',
  sousIt: 'Fêtes d’Italie et anniversaires',
  sousRu: 'Fêtes de Russie et anniversaires',
  noteRu: 'Les fêtes viennent de Russie. Pâques orthodoxe et Maslenitsa changent de date chaque année ; Noël est le 7 janvier.',
  sousPl: 'Fêtes de Pologne et anniversaires',
  notePl: 'Les fêtes viennent de Pologne. Pâques, le lundi de Pâques et le Jeudi gras changent de date chaque année ; Noël se fête dès le soir du 24 décembre.',
  sousUk: 'Fêtes d’Ukraine et anniversaires',
  noteUk: 'Les fêtes viennent d’Ukraine. Pâques orthodoxe et Masnytsia changent de date chaque année ; depuis la réforme du calendrier de 2023, Noël est le 25 décembre, mais beaucoup de familles gardent le 7 janvier.',
  noteIt: 'Les fêtes viennent d’Italie. Pâques et le Mardi gras changent de date chaque année ; Ognissanti et le 25 avril sont des fêtes sobres.',
  noteEs: 'Les fêtes viennent d’Espagne. Pâques change de date chaque année ; Todos los Santos est une fête sobre.',
  sousEn: 'Fêtes du monde anglais et anniversaires',
  souvenirs: { one: 'souvenir', other: 'souvenirs' },
  parAn: 'fêtes par an',
  prochaine: 'prochaine',
  faite: 'faite',
  afaire: 'à faire',
  rejouable: 'rejouable',
  note: 'Noël se fête deux fois, le 25 décembre et le 7 janvier ; les autres fêtes religieuses suivent l’ancien calendrier, comme la majorité des familles en Moldavie. Pâques change de date chaque année.',
  noteEn: 'Les fêtes viennent du Royaume-Uni, d’Irlande et des États-Unis. Pâques, Mardi gras (Pancake Day) et Thanksgiving changent de date chaque année ; Remembrance Day est une fête sobre.',
} as const

export const fete = {
  ecouterAria: 'Écouter {texte}',
  calendrier: 'Calendrier des fêtes',
  prochaine: 'Prochaine fête',
  duJour: 'Fête du jour',
  tonJour: 'ton jour',
  ferie: 'Jour férié',
  populaire: 'Fête populaire',
  niveauMots: '{type} · {niveau} · {n} mots',
  dejaFaite: 'Déjà faite cette année : tu peux la rejouer.',
  adire: 'À dire aujourd’hui',
  commencer: 'Commencer · 12 exercices',
  compte: 'Ça compte dans ton objectif du jour, comme une session.',
  inconnue: 'Fête inconnue',
} as const

export const feteCard = {
  duJour: 'Fête du jour',
  duDate: 'Fête du {date}',
  fiche: '{fr} · une fiche et 12 exercices sur {n} mots',
  reste: 'Elle reste ici tant que tu ne l’as pas faite',
} as const

export const feteFinFetes = {
  accomplie: 'Fête accomplie',
  bonnes: {
    one: '{n} bonne réponse sur {total} du premier coup',
    other: '{n} bonnes réponses sur {total} du premier coup',
  },
  souvenirAlt: 'Souvenir : {fr}',
  souvenir: 'Souvenir : {fr}',
  range: '· rangé dans ton calendrier',
  coffreGagne: 'Coffre de fête gagné',
  coffreGagneSous: '3 skins de fête pour tes objets, et 1 objet habillé.',
  ouvrir: 'Ouvrir',
  coffre: 'Coffre de fête',
  coffreRate: 'Il s’ouvre à {seuil} % de bonnes réponses du premier coup (là : {pct} %). Tu peux retenter jusqu’à la fête suivante.',
  retenter: 'Retenter',
  motsFete: '{n} mots de la fête',
  ajoutes: '{n} mots ajoutés : ils passent en tête de tes nouveaux mots du jour.',
  dejaDans: 'Ils sont déjà dans tes révisions.',
  continuer: 'Continuer',
  ajouterQ: 'Les ajouter à tes révisions ? Ils passent en tête de tes nouveaux mots, au rythme habituel de 10 par jour.',
  ajouter: 'Ajouter à mes révisions',
  nonMerci: 'Non merci, continuer',
} as const

export const feteGram = {
  titre: 'Grammaire de fête',
  ecouterPhrase: 'Écouter la phrase',
  atoi: 'À toi',
  reponses: 'Réponses',
  exact: 'Exact ! Bien joué.',
  pasTout: 'Pas tout à fait : essaie encore.',
  continuerExo: 'Continuer vers l’exercice',
  passerExo: 'Passer à l’exercice',
} as const

export const feteJour = {
  tonAnniversaire: 'ton anniversaire',
  tonJour: 'Ton jour',
  aujourdhui: 'Aujourd’hui · {date}',
  carteAttend: 'Une carte t’attend',
  doubleFr: 'Deux fêtes le même jour : deux cartes t’attendent.',
  gardee: 'Barza l’a gardée pour toi.',
  recue: 'Tu as reçu une carte de vœux.',
  ouvrirAria: 'Ouvrir la carte de {nom}',
  toucher: 'Touche pour l’ouvrir',
  retourner: 'Retourner la carte',
  voirRecto: 'Voir le recto',
  voirVerso: 'Voir le verso',
  suivante: 'Carte suivante ({n}/{total})',
  feter: 'Fêter avec Barza',
  plusTard: 'Plus tard',
} as const
