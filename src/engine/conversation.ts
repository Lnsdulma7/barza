// Conversation avec un allié (Barza v8) : logique pure, sans écran ni réseau.
// Deux modes partagent le même déroulé de 10 échanges : « guidé » (réponses à choisir, hors-ligne, gratuit)
// et « libre » (réponses écrites, jugées par une IA en ligne, avec un plafond par jour). Le code de l'IA est dans
// conversation-ai.ts ; ici : le contenu, l'avancement, le mode à proposer et le plafond du jour.
import type { AllyId } from './journey'
import type { Localized } from './langs'
import { shuffle, type Rng } from './quiz'

export type Quality = 'juste' | 'presque' | 'faux'

export interface ConvChoice {
  ro: string
  quality: Quality
  /** « presque » : la même réponse, corrigée. « faux » : la réponse juste du tour. */
  fix?: string
  /** Courte explication de la faute (« presque » et « faux »). */
  note?: Localized
}
export interface ConvTurn {
  say: { ro: string } & Localized
  choices: ConvChoice[]
}
export interface Conversation {
  id: string
  ally: AllyId
  level: string
  title: Localized
  turns: ConvTurn[]
}
export interface ConversationsFile { conversations: Conversation[] }

/**
 * Fichier de conversations d'une langue autre que le roumain : le texte appris est sous `text` (comme les histoires),
 * il est lu comme `ro` par le reste de l'appli.
 */
export function fromNeutralFile(file: unknown): ConversationsFile {
  type Raw = { say: { text: string }; choices: { text: string }[] }
  const raw = file as { conversations: (Omit<Conversation, 'turns'> & { turns: Raw[] })[] }
  return {
    conversations: raw.conversations.map((c) => ({
      ...c,
      turns: c.turns.map((t) => ({
        ...t,
        say: { ...t.say, ro: t.say.text },
        choices: t.choices.map((ch) => ({ ...ch, ro: ch.text })),
      })) as unknown as ConvTurn[],
    })),
  }
}

/** Nombre d'échanges d'une conversation : la barre du haut a autant de segments. */
export const EXCHANGES = 10

const CEDILLA = /[şţŞŢ]/
const RO_SPACE = /\s[!?:;]/

/** Contrôle du contenu (npm run check:content et tests). */
export function validateConversations(file: ConversationsFile): string[] {
  const errs: string[] = []
  const ids = new Set<string>()
  for (const c of file.conversations) {
    if (ids.has(c.id)) errs.push(`${c.id} : identifiant en double`)
    ids.add(c.id)
    if (c.turns.length !== EXCHANGES) errs.push(`${c.id} : ${c.turns.length} tours au lieu de ${EXCHANGES}`)
    c.turns.forEach((turn, i) => {
      const at = `${c.id} tour ${i + 1}`
      if (!turn.say.fr) errs.push(`${at} : traduction française manquante`)
      const count = (q: Quality) => turn.choices.filter((x) => x.quality === q).length
      for (const q of ['juste', 'presque', 'faux'] as const) if (count(q) !== 1) errs.push(`${at} : ${count(q)} réponse(s) « ${q} » au lieu d'une`)
      for (const ch of turn.choices) {
        if (ch.quality !== 'juste' && (!ch.fix || !ch.note?.fr)) errs.push(`${at} : « ${ch.ro} » sans forme correcte ou sans note`)
        if (ch.quality === 'faux' && ch.fix !== turn.choices.find((x) => x.quality === 'juste')?.ro) errs.push(`${at} : un « faux » doit montrer la réponse juste`)
        if (ch.quality === 'presque' && ch.fix === ch.ro) errs.push(`${at} : « ${ch.ro} » : la forme correcte est identique à la réponse`)
      }
      const ro = [turn.say.ro, ...turn.choices.flatMap((x) => [x.ro, x.fix ?? ''])]
      for (const text of ro) {
        if (CEDILLA.test(text)) errs.push(`${at} : cédille au lieu de la virgule : « ${text} »`)
        if (RO_SPACE.test(text)) errs.push(`${at} : espace avant la ponctuation : « ${text} »`)
      }
    })
  }
  return errs
}

/** Les trois réponses d'un tour dans un ordre mélangé (la bonne ne tombe pas toujours au même endroit). */
export function shuffledChoices(turn: ConvTurn, rng: Rng): ConvChoice[] {
  return shuffle(turn.choices, rng)
}

/** Mots de la forme correcte absents de la réponse : ce sont eux qu'on souligne dans la correction. */
export function diffWords(mine: string, fix: string): { text: string; changed: boolean }[] {
  const clean = (w: string) => w.toLowerCase().replace(/[.,!?;:«»„”"]/g, '')
  const had = new Set(mine.split(/\s+/).map(clean))
  return fix.split(/\s+/).filter(Boolean).map((text) => ({ text, changed: !had.has(clean(text)) }))
}

// ————— Avancement —————
export interface ConvState {
  /** Verdict de chaque échange déjà joué, dans l'ordre. */
  marks: Quality[]
}
export const newConversation = (): ConvState => ({ marks: [] })
export const answered = (s: ConvState, total = EXCHANGES): boolean => s.marks.length >= total
export function answer(s: ConvState, q: Quality): ConvState {
  return { marks: [...s.marks, q] }
}
/** Réponses justes (tout le reste est à revoir). */
export const rightCount = (s: ConvState): number => s.marks.filter((q) => q === 'juste').length
/** Indices des échanges à revoir (« presque » et « faux »). */
export const toReview = (s: ConvState): number[] => s.marks.flatMap((q, i) => (q === 'juste' ? [] : [i]))

// ————— Mode : IA ou guidé —————
/** Échanges permis par jour avec l'IA (une conversation). Le gratuit n'en a pas : il reste guidé. À valider avec l'offre Plus. */
export const DAILY_AI_EXCHANGES = EXCHANGES

export interface AiUsage { day: string; n: number }

export const aiLeft = (u: AiUsage | undefined, day: string): number => Math.max(0, DAILY_AI_EXCHANGES - (u && u.day === day ? u.n : 0))
export function addAiExchange(u: AiUsage | undefined, day: string): AiUsage {
  return { day, n: (u && u.day === day ? u.n : 0) + 1 }
}

export type ConvMode =
  | { mode: 'ia' }
  | { mode: 'consent' }
  | { mode: 'guide'; why: 'off' | 'offline' | 'quota' }

/**
 * Mode à proposer. L'IA ne démarre qu'avec l'option activée, une connexion et du plafond restant ; le premier envoi
 * demande l'accord de l'apprenant (écran de consentement). Sinon on reste en conversation guidée, qui marche toujours.
 */
export function chooseMode(o: { aiAvailable: boolean; consent: boolean; online: boolean; usage?: AiUsage; day: string }): ConvMode {
  if (!o.aiAvailable) return { mode: 'guide', why: 'off' }
  if (!o.online) return { mode: 'guide', why: 'offline' }
  if (aiLeft(o.usage, o.day) === 0) return { mode: 'guide', why: 'quota' }
  return o.consent ? { mode: 'ia' } : { mode: 'consent' }
}

/** Progression gardée dans le profil : meilleure note et nombre de conversations finies, par conversation. */
export interface ConvProgress { done: number; best: number; lastDay?: string }
export function recordFinished(p: ConvProgress | undefined, right: number, day: string): ConvProgress {
  return { done: (p?.done ?? 0) + 1, best: Math.max(p?.best ?? 0, right), lastDay: day }
}
