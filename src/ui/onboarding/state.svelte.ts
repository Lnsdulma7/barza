// Affichage du premier lancement (plein écran, au-dessus des onglets).
import { needsOnboarding } from '../../db/onboarding'

export const onboarding = $state<{ open: boolean; mode: 'complet' | 'test' }>({ open: false, mode: 'complet' })

/** Au démarrage : ouvre le parcours s'il n'a jamais été terminé ni passé. */
export async function checkOnboarding() {
  try {
    if (await needsOnboarding()) Object.assign(onboarding, { open: true, mode: 'complet' })
  } catch (err) {
    console.error('Premier lancement : vérification impossible', err)
  }
}

/** « Refaire le test » depuis le Profil : seulement O4 et O5. */
export function openPlacementTest() {
  Object.assign(onboarding, { open: true, mode: 'test' })
}
