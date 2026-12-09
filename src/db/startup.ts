// Au démarrage : installe les packs embarqués et crée les cartes manquantes (idempotent).
import { EMBEDDED_PACKS } from '../content/embedded'
import { syncEmbeddedPacks } from './reviews'

export const packsReady: Promise<void> = syncEmbeddedPacks(EMBEDDED_PACKS)
  .then(() => undefined)
  .catch((err) => console.error('Installation des packs impossible', err))
