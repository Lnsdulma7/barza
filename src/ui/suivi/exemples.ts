// Aperçu du tableau de bord parent (maquette validée le 2026-12-28) : des enfants inventés.
// Rien n'est lu ni écrit dans la base, rien n'est envoyé ; les vraies données viendront avec les comptes.

export type EnfantId = 'lina' | 'tom'

export interface Enfant {
  id: EnfantId
  nom: string
  /** Jours travaillés cette semaine, du lundi au dimanche. */
  jours: boolean[]
}

export const ENFANTS: Record<EnfantId, Enfant> = {
  lina: { id: 'lina', nom: 'Lina', jours: [true, true, false, true, true, true, false] },
  tom: { id: 'tom', nom: 'Tom', jours: [false, false, false, false, false, false, false] },
}

export const SEMAINE = { sessions: 6, maitrises: 146, gagnes: 23, retenus: 87, pointsDePlus: 3, conversations: 4, notions: 8, acquises: 5 }
export const PAUSE = { maitrises: 31, jours: 2, objectif: 3, minutes: 24 }
/** Minutes par activité, de la plus longue à la plus courte. */
export const TEMPS = [['exercices', 31], ['revisions', 19], ['conversation', 14], ['lecture', 8]] as const

