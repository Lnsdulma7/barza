// Choix en cours dans l'assistant : gardés quand on revient en arrière, jetés à la fermeture.
import type { Level } from '../../engine/examen'

export const draft = $state<{ subjects: string[]; level: Level; date: string; keep: boolean }>({ subjects: [], level: 1, date: '', keep: false })

export function resetDraft() {
  Object.assign(draft, { subjects: [], level: 1, date: '', keep: false })
}
