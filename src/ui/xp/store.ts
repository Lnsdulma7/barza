// XP en direct (accueil, sessions, profil) : se recalcule à chaque réponse enregistrée.
// Pas d'attente de `packsReady` dans la requête (piège Dexie, voir cards-data.ts).
import { liveQuery } from 'dexie'
import { loadXpContext } from '../../db/xp-data'

export const xpLive = () => liveQuery(() => loadXpContext())

export const GIVRE = '#8fcbea'
