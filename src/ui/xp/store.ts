// XP en direct (accueil, sessions, profil) : se recalcule à chaque réponse enregistrée.
// Pas d'attente de `packsReady` dans la requête (piège Dexie, voir cards-data.ts).
import { liveQuery } from 'dexie'
import { loadXpContext } from '../../db/xp-data'

export const xpLive = () => liveQuery(() => loadXpContext())

/** Libellés des lignes « XP gagnée » de la fin de session (maquette S3, lot 8). */
export const CATEGORY_LABEL = {
  echeance: 'Révisions à l’échéance',
  oublie: 'Mots presque oubliés retrouvés',
  nouveau: 'Nouveaux mots',
  quiz: 'Questions de quiz',
  grammaire: 'Exercices de grammaire',
  conjugaison: 'Conjugaisons',
  lecture: 'Questions sur une histoire',
} as const

export const GIVRE = '#8fcbea'
