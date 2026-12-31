// Au démarrage : installe les packs embarqués et crée les cartes manquantes (idempotent),
// puis fige l'XP des journées terminées (v0.11 ; la première fois, tout l'historique).
import { packsEmbarquesParLots } from '../content/embedded'
import { preparation } from '../ui/preparation.svelte'
import { loadTargetLang } from '../i18n/ui-lang'
import { getTargetLang, getUiLang } from '../engine/langs'
import { allegerPack } from '../content/gloss-slim'
import { db } from './db'
import { PACKS_SYNC_KEY } from './packs-sync'
import { marquerLancement } from '../lancement'
import { APP_VERSION } from '../app-version'
import { createMissingCards, installEmbeddedPacks } from './reviews'
import { freezePastDays } from './xp-data'
import { markFetesStart, syncFetePacks } from './fetes-data'

/**
 * Les 1 125 packs embarqués ne changent qu'avec une nouvelle version de l'app : on ne les recharge (≈ 1 150 requêtes,
 * ≈ 200 Mo de mémoire) que la première fois après une mise à jour, un changement de langue apprise ou une importation.
 */
async function syncEmbedded(): Promise<void> {
  // La langue d'interface fait partie de la marque : les traductions gardées dans les mots installés en dépendent.
  const ui = getUiLang()
  const marque = `${APP_VERSION}|${getTargetLang()}|${ui}`
  if (!import.meta.env.DEV && localStorage.getItem(PACKS_SYNC_KEY) === marque && (await db.packs.count()) > 0) return
  // Les packs sont installés par lots (mémoire basse), derrière la page « Je prépare tes mots… ».
  preparation.active = true
  try {
    const now = new Date()
    for await (const lot of packsEmbarquesParLots()) await installEmbeddedPacks(lot.map((p) => allegerPack(p, ui)), db, now, ui)
    await createMissingCards(db, now)
  } finally {
    preparation.active = false
  }
  localStorage.setItem(PACKS_SYNC_KEY, marque)
}

// Packs des fêtes (v0.13) d'abord : ceux dont j'ai des cartes doivent être installés avant la création des cartes.
export const packsReady: Promise<void> = loadTargetLang()
  .then(() => syncFetePacks())
  .then(syncEmbedded)
  .then(() => markFetesStart())
  .then(() => marquerLancement('packs'))
  .catch((err) => console.error('Installation des packs impossible', err))

function freeze() {
  freezePastDays().catch((err) => console.error('Calcul de l’XP impossible', err))
}
packsReady.then(freeze)
// L'app peut rester ouverte d'un jour à l'autre : on fige la veille au retour.
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') freeze() })
