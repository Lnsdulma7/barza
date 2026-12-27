// Conversations avec un allié (Barza v8) côté base locale : progression, plafond du jour de l'IA, accord de l'apprenant.
import { iaSimuleeOuverte } from '../engine/offre'
import conversationsA2 from '../../content/conversations/bunica-visite-a2.json'
import conversationsVisites from '../../content/conversations/visites-a2.json'
import conversationsEn from '../../content/conversations/visites-en.json'
import { addAiExchange, fromNeutralFile, recordFinished, type AiUsage, type ConvProgress, type Conversation, type ConversationsFile } from '../engine/conversation'
import { db, DEFAULT_PROFILE, DEFAULT_SETTINGS, type BarzaDB } from './db'

export const CONVERSATIONS: Conversation[] = [
  ...[conversationsA2, conversationsVisites].flatMap((f) => (f as unknown as ConversationsFile).conversations),
  ...fromNeutralFile(conversationsEn).conversations,
]
export const conversationById = (id: string) => CONVERSATIONS.find((c) => c.id === id)

export interface ConvPrefs {
  progress: Record<string, ConvProgress>
  usage?: AiUsage
  /** true = accepté, false = désactivé, absent = pas encore demandé. */
  consent?: boolean
  /** IA simulée : avec Plus tant que la vente est fermée, ou par l'interrupteur de test des Réglages (Settings.aiSim). */
  sim: boolean
  /** Mode silencieux : pas d'oral, on garde le clavier. */
  silent: boolean
}

export async function loadConvPrefs(base: BarzaDB = db): Promise<ConvPrefs> {
  const [p, s] = await Promise.all([base.profile.get('me'), base.settings.get('me')])
  return { progress: p?.conversations ?? {}, usage: p?.aiUsage, consent: s?.aiConsent, sim: s?.aiSim === true || iaSimuleeOuverte(), silent: s?.silent === true }
}

/** L'apprenant accepte (true) ou désactive (false) l'envoi de ses messages à l'IA. */
export async function setAiConsent(on: boolean, base: BarzaDB = db) {
  const cur = await base.settings.get('me')
  await base.settings.put({ ...DEFAULT_SETTINGS, ...cur, aiConsent: on, id: 'me' })
}

export async function setAiSim(on: boolean, base: BarzaDB = db) {
  const cur = await base.settings.get('me')
  await base.settings.put({ ...DEFAULT_SETTINGS, ...cur, aiSim: on, id: 'me' })
}

/** Compte un échange avec l'IA dans le plafond du jour. */
export async function countAiExchange(day: string, base: BarzaDB = db): Promise<AiUsage> {
  return base.transaction('rw', base.profile, async () => {
    const cur = (await base.profile.get('me')) ?? DEFAULT_PROFILE
    const aiUsage = addAiExchange(cur.aiUsage, day)
    await base.profile.put({ ...cur, aiUsage })
    return aiUsage
  })
}

/** Garde la meilleure note d'une conversation terminée. */
export async function finishConversation(id: string, right: number, day: string, base: BarzaDB = db): Promise<ConvProgress> {
  return base.transaction('rw', base.profile, async () => {
    const cur = (await base.profile.get('me')) ?? DEFAULT_PROFILE
    const next = recordFinished(cur.conversations?.[id], right, day)
    await base.profile.put({ ...cur, conversations: { ...(cur.conversations ?? {}), [id]: next } })
    return next
  })
}
