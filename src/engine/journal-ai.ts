// Fournisseur de la correction du Journal (Storklang v8). L'app ne parle qu'à cette interface ; le vrai serveur
// (clé du modèle gardée côté serveur, plafond appliqué, aucun identifiant transmis) viendra s'y brancher plus tard.
import { correctText, type JournalCorrection } from './journal'

export interface JournalProvider {
  correct(text: string, signal?: AbortSignal): Promise<JournalCorrection>
}

/** Délai simulé : assez long pour voir Bunica relire. */
const SIMULATED_DELAY_MS = 1400

export function simulatedJournalProvider(delayMs = SIMULATED_DELAY_MS): JournalProvider {
  return {
    correct(text, signal) {
      return new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(new DOMException('annulé', 'AbortError'))
        const onAbort = () => { clearTimeout(timer); reject(new DOMException('annulé', 'AbortError')) }
        const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(correctText(text)) }, delayMs)
        signal?.addEventListener('abort', onAbort, { once: true })
      })
    },
  }
}
