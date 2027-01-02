// Au démarrage : installe les packs embarqués et crée les cartes manquantes (idempotent),
// puis fige l'XP des journées terminées (v0.11 ; la première fois, tout l'historique).
import { chargeursDeLangue, packsParLots } from '../content/embedded'
import { preparation } from '../ui/preparation.svelte'
import { loadTargetLang } from '../i18n/ui-lang'
import { getTargetLang, getUiLang } from '../engine/langs'
import { allegerPack } from '../content/gloss-slim'
import { db } from './db'
import { ecrireEmpreintes, empreinteInstallee, lireEmpreintes, PACKS_SYNC_KEY, SEUIL_PAGE_PREPARATION } from './packs-sync'
import { marquerLancement } from '../lancement'
import { APP_VERSION } from '../app-version'
import { createMissingCards, installEmbeddedPacks, packsARecopier } from './reviews'
import { freezePastDays } from './xp-data'
import { markFetesStart, syncFetePacks } from './fetes-data'

/**
 * Les packs embarqués ne changent qu'avec une nouvelle version de l'app, et seule la langue apprise est installée :
 * au premier lancement après une mise à jour (ou un changement de langue apprise ou d'interface, ou une importation),
 * on compare l'empreinte de chaque pack de la langue à celle déjà installée et on ne recopie que ceux qui ont changé.
 * La page « Je prépare tes mots… » ne s'affiche que s'il y en a beaucoup (voir SEUIL_PAGE_PREPARATION).
 */
async function syncEmbedded(): Promise<void> {
  // La langue d'interface fait partie de la marque : les traductions gardées dans les mots installés en dépendent.
  const ui = getUiLang()
  const cible = getTargetLang()
  const marque = `${APP_VERSION}|${cible}|${ui}`
  if (!import.meta.env.DEV && localStorage.getItem(PACKS_SYNC_KEY) === marque && (await db.packs.count()) > 0) return
  const chargeurs = await chargeursDeLangue(cible)
  // En développement, pas d'empreintes : tout est recopié à chaque lancement (les packs de démonstration changent sans version).
  const manifeste: Record<string, string> = import.meta.env.DEV ? {} : (await import('virtual:packs-manifest')).default
  const attendues = new Map([...chargeurs.keys()].map((id) => [id, manifeste[id] === undefined ? undefined : empreinteInstallee(manifeste[id], ui)] as const))
  const enregistrees = lireEmpreintes()
  const aRecopier = await packsARecopier(attendues, enregistrees)
  const now = new Date()
  // Les packs sont recopiés par lots (mémoire basse) ; derrière la page « Je prépare tes mots… » s'il y en a beaucoup.
  if (aRecopier.length > SEUIL_PAGE_PREPARATION) preparation.active = true
  try {
    for await (const lot of packsParLots(aRecopier, chargeurs)) {
      await installEmbeddedPacks(lot.map((p) => allegerPack(p, ui)), db, now, ui, true)
      // L'empreinte est notée lot après lot : un lancement interrompu reprend où il s'est arrêté.
      for (const p of lot) {
        const attendue = attendues.get(p.pack.id)
        if (attendue) enregistrees[p.pack.id] = attendue
      }
      ecrireEmpreintes(enregistrees)
    }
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
