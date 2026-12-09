// Au démarrage : installe les packs embarqués et crée les cartes manquantes (idempotent),
// puis fige l'XP des journées terminées (v0.11 ; la première fois, tout l'historique).
import { EMBEDDED_PACKS } from '../content/embedded'
import { syncEmbeddedPacks } from './reviews'
import { freezePastDays } from './xp-data'

export const packsReady: Promise<void> = syncEmbeddedPacks(EMBEDDED_PACKS)
  .then(() => undefined)
  .catch((err) => console.error('Installation des packs impossible', err))

function freeze() {
  freezePastDays().catch((err) => console.error('Calcul de l’XP impossible', err))
}
packsReady.then(freeze)
// L'app peut rester ouverte d'un jour à l'autre : on fige la veille au retour.
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') freeze() })
