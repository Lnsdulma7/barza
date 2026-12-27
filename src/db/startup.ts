// Au démarrage : installe les packs embarqués et crée les cartes manquantes (idempotent),
// puis fige l'XP des journées terminées (v0.11 ; la première fois, tout l'historique).
import { loadEmbeddedPacks } from '../content/embedded'
import { loadTargetLang } from '../i18n/ui-lang'
import { syncEmbeddedPacks } from './reviews'
import { freezePastDays } from './xp-data'
import { markFetesStart, syncFetePacks } from './fetes-data'

// Packs des fêtes (v0.13) d'abord : ceux dont j'ai des cartes doivent être installés avant la création des cartes.
export const packsReady: Promise<void> = loadTargetLang()
  .then(() => syncFetePacks())
  .then(() => loadEmbeddedPacks())
  .then((packs) => syncEmbeddedPacks(packs))
  .then(() => markFetesStart())
  .then(() => undefined)
  .catch((err) => console.error('Installation des packs impossible', err))

function freeze() {
  freezePastDays().catch((err) => console.error('Calcul de l’XP impossible', err))
}
packsReady.then(freeze)
// L'app peut rester ouverte d'un jour à l'autre : on fige la veille au retour.
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') freeze() })
