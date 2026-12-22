// Conversations en direct pour l'accueil de Lire & parler (progression, accord, plafond).
import { liveQuery } from 'dexie'
import { loadConvPrefs } from '../../db/conversation-data'

export const convLive = () => liveQuery(() => loadConvPrefs())
