// Fournisseur de la conversation libre (Barza v8). L'app ne parle qu'à cette interface : le vrai serveur
// (qui garde la clé du modèle, applique le plafond et retire tout identifiant) viendra s'y brancher plus tard.
// En attendant, `simulatedProvider` répond sans réseau ni coût : il suit le script de la conversation guidée.
import { gradeText, type Rng } from './quiz'
import type { Conversation, Quality } from './conversation'
import { tx, type LangCode, type Localized } from './langs'

export interface AiMessage { role: 'ally' | 'me'; text: string }
export interface AiReply {
  /** Verdict sur la dernière réponse de l'apprenant. */
  verdict: Quality
  /** Forme correcte et courte explication, si la réponse n'était pas juste. */
  fix?: string
  note?: string
  /** Question de l'apprenant en français : aide de l'allié, sans verdict ni échange consommé. */
  help?: { ro: string; fr: string }
  /** Réplique suivante de l'allié (absente après le dernier échange). */
  next?: { ro: string; fr: string }
}
export interface AiProvider {
  /** `turn` : indice de l'échange auquel l'apprenant vient de répondre (0 à 9). */
  reply(conversation: Conversation, turn: number, history: AiMessage[], lang: LangCode, signal?: AbortSignal): Promise<AiReply>
}

/** Question posée en français (« Comment on dit… ? ») : l'IA simulée y répond par un coup de pouce. */
const FRENCH_QUESTION = /^\s*(comment|que |qu['’]est|c['’]est quoi|ça veut dire|je ne sais pas)/i

/** Délai d'une réponse simulée : assez long pour voir Bunica réfléchir. */
const SIMULATED_DELAY_MS = 900

/** IA simulée : compare le texte écrit aux réponses du script (accents manquants = « presque »). */
export function simulatedProvider(rng: Rng = Math.random, delayMs = SIMULATED_DELAY_MS): AiProvider {
  return {
    async reply(conv, turn, history, lang, signal) {
      await new Promise<void>((resolve, reject) => {
        if (signal?.aborted) return reject(new DOMException('annulé', 'AbortError'))
        const onAbort = () => { clearTimeout(timer); reject(new DOMException('annulé', 'AbortError')) }
        const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve() }, delayMs * (0.8 + rng() * 0.4))
        signal?.addEventListener('abort', onAbort, { once: true })
      })
      if (FRENCH_QUESTION.test(history.filter((m) => m.role === 'me').at(-1)?.text ?? '')) {
        const hint = conv.turns[turn].choices.find((c) => c.quality === 'juste')!.ro
        return { verdict: 'juste', help: { ro: hint, fr: '' } }
      }
      const mine = history.filter((m) => m.role === 'me').at(-1)?.text ?? ''
      const here = conv.turns[turn]
      const right = here.choices.find((c) => c.quality === 'juste')!
      const near = here.choices.find((c) => c.quality === 'presque')!
      const exact = gradeText(mine, [right.ro])
      let verdict: Quality
      let note: Localized | undefined
      let fix: string | undefined
      if (exact === 'juste') verdict = 'juste'
      else if (exact === 'presque') { verdict = 'presque'; fix = right.ro } // accents manquants : pas de note, l'écran le dit
      else if (gradeText(mine, [near.ro]) !== 'faux') { verdict = 'presque'; note = near.note; fix = near.fix } // la faute prévue par le script
      else { verdict = 'faux'; note = here.choices.find((c) => c.quality === 'faux')?.note; fix = right.ro }
      const upcoming = conv.turns[turn + 1]
      return {
        verdict,
        fix,
        note: note ? tx(note, lang) : undefined,
        next: upcoming ? { ro: upcoming.say.ro, fr: tx(upcoming.say, lang) } : undefined,
      }
    },
  }
}
