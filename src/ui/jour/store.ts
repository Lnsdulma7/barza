// Chemin du jour en direct (accueil, barre d'onglets) : suit le profil.
import { liveQuery } from 'dexie'
import { readable } from 'svelte/store'
import { cheminStep, type CheminState, type CheminStep } from '../../engine/jour'
import { loadChemin } from '../../db/jour-data'

export interface CheminView { state: CheminState; step: CheminStep }

const live = readable<CheminView | undefined>(undefined, (set) => {
  const sub = liveQuery(() => loadChemin()).subscribe({ next: (state) => set({ state, step: cheminStep(state) }), error: () => {} })
  return () => sub.unsubscribe()
})
export const cheminLive = () => live
