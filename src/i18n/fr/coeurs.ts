// Cœurs : page « +1 cœur », ligne de cœurs, perte, fin d'exercice, sac d'objets, « Plus de cœurs » et quiz de récupération.
// (coeurs/CoeurPages.svelte, CoeursLigne.svelte, CoeursFin.svelte, PerteCoeur.svelte, Sac.svelte, PlusDeCoeurs.svelte)
export const coeurPages = {
  aria: '{kind} : {titre}, +1 cœur',
  plusQue: { one: 'Plus que {n} cœur', other: 'Plus que {n} cœurs' },
  kicker: '{kind} · {titre} ·',
  avec: 'Avec {hote}, tu révises {apprend}.',
  jouer: 'Jouer',
  plusTard: 'Plus tard',
  jeuDuJour: 'Jeu du jour',
  jeuBonus: 'Jeu bonus',
  vulpita: 'Vulpița',
  vendange: {
    titre: 'Vendange',
    ro: 'Hai la cules! Doar cuvintele neutre.',
    fr: 'Viens vendanger ! Seulement les mots neutres.',
    apprend: 'le genre des noms, dans la vigne',
  },
  marche: {
    titre: 'Marché',
    ro: 'Hai la piață cu mine!',
    fr: 'Viens au marché avec moi !',
    apprend: 'les prix en lei, dits en toutes lettres',
  },
  hotes: { nicu: 'Nea Nicu', bunica: 'Bunica', cumatra: 'Tania', andrei: 'Andrei' },
} as const

export const coeursLigne = {
  aria: { one: '{n} cœur sur {base}', other: '{n} cœurs sur {base}' },
} as const

export const coeursFin = {
  titre: 'Cœurs',
  rendus: { one: '{n} rendu : 75 % de réussite ou plus', other: '{n} rendus : 75 % de réussite ou plus' },
  perdus: { one: '{n} perdu', other: '{n} perdus' },
  aucunPerdu: 'aucun perdu',
  prochain: '+1 à {heure}',
} as const

export const perteCoeur = {
  reste: { one: 'Il te reste {n} cœur.', other: 'Il te reste {n} cœurs.' },
  plus: 'Plus de cœurs.',
} as const

export const sac = {
  titre: 'Cœurs et objets',
  bonus: '{n} cœurs, bonus compris',
  surCinq: '{n} sur 5',
  prochain: '+1 à {heure}',
  essais: {
    one: '{n} essai de récupération aujourd’hui',
    other: '{n} essais de récupération aujourd’hui',
  },
  bue: { one: '{nom} bue : {n} cœur.', other: '{nom} bue : {n} cœurs.' },
  pasOuvert: '{origine}. Pas encore ouvert.',
  ouvrir: 'Ouvrir',
  skins: 'Skins de fête',
  pourObjet: 'pour {objet} · {n} sur {total}',
  appliquer: 'Appliquer',
  rare: 'Rare',
  skinDeFete: ' · skin de fête',
  pips: {
    one: '{n} utilisation sur {total} avant que le skin rejoigne l’album',
    other: '{n} utilisations sur {total} avant que le skin rejoigne l’album',
  },
  boire: 'Boire',
  album: 'Album des fêtes',
  albumSous: 'Les skins portés jusqu’au bout, et ceux à gagner.',
} as const

export const plusDeCoeurs = {
  gardeeF: 'Ta {nom} est gardée à la question {n}.',
  gardeeM: 'Ton {nom} est gardé à la question {n}.',
  finirLa: 'Regagne des cœurs pour la finir.',
  finirLe: 'Regagne des cœurs pour le finir.',
  continuer: 'Regagne des cœurs pour continuer.',
  titre: 'Plus de cœurs',
  quiz: 'Quiz de récupération',
  regles: '{questions} questions tirées de tes erreurs fréquentes, {fautes} faute permise. Réussi : +{gain} cœurs.',
  essai: 'Essai {n} sur {total} aujourd’hui',
  plume: 'Utiliser une plume · +{n}',
  lancer: 'Lancer la récupération',
  plumes: {
    one: 'Tu as {n} plume de résurrection. Elle remplace le quiz de récupération.',
    other: 'Tu as {n} plumes de résurrection. Elle remplace le quiz de récupération.',
  },
  quitterGarder: 'Quitter et garder ma place',
  quitter: 'Quitter',
  recuperation: 'Récupération',
  tiree: {
    one: 'Tirée de ton journal d’erreurs ({n} fois ratée)',
    other: 'Tirée de ton journal d’erreurs ({n} fois ratées)',
  },
  dejaVu: 'Un mot que tu as déjà vu',
  fauteUtilisee: 'Faute permise utilisée',
  reponse: 'Réponse :',
  deuxiemeFaute: 'Deuxième faute : la récupération s’arrête là.',
  fautePermise: 'C’était ta faute permise.',
  encore: { one: 'Encore {n} question.', other: 'Encore {n} questions.' },
  derniere: 'C’était la dernière.',
  continuerBtn: 'Continuer',
  surN: '{n} sur {total}',
  surNSansFaute: '{n} sur {total} · sans faute',
  regagnes: 'Cœurs regagnés',
  repasses: 'Tes points faibles viennent d’être revus. Une réponse ratée repart d’office dans tes révisions.',
  reprendreQ: 'Reprendre · question {n}',
  reprendre: 'Reprendre',
  pasCetteFois: 'Pas cette fois',
  deuxFautes: 'Deux fautes : la récupération n’est pas validée. Il te reste un essai aujourd’hui, avec d’autres questions.',
  reessayer: 'Réessayer · essai {n} sur {total}',
  pause: 'Exercices en pause',
  repriseA: 'Reprise à {heure}',
  repriseBientot: 'Reprise bientôt',
  rechargeAuto: '+1 cœur toutes les 4 h',
  pause1: 'Les {n} essais de récupération sont utilisés pour aujourd’hui.',
  pause2: 'Tes révisions « À revoir », la lecture des leçons et Mes cartes restent ouvertes.',
} as const
