// Choix en cours dans l'assistant : gardés quand on revient en arrière, jetés à la fermeture.
import type { Level } from '../../engine/examen'

export const draft = $state<{ subjects: string[]; level: Level; date: string }>({ subjects: [], level: 1, date: '' })

export function resetDraft() {
  Object.assign(draft, { subjects: [], level: 1, date: '' })
}
