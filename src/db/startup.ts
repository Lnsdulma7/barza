// Au démarrage : installe les packs embarqués et crée les cartes manquantes (idempotent),
// puis fige l'XP des journées terminées (v0.11 ; la première fois, tout l'historique).
import { EMBEDDED_PACKS } from '../content/embedded'
import { syncEmbeddedPacks } from './reviews'
import { freezePastDays } from './xp-data'
import { markFetesStart, syncFetePacks } from './fetes-data'
import { db } from './db'
import { DEFAULT_UI_LANG, isLangCode, setUiLang } from '../engine/langs'

// Langue de l'interface : celle des réglages (français tant que l'utilisateur n'en a pas choisi une autre).
db.settings.get('me').then((s) => setUiLang(isLangCode(s?.uiLang) ? s.uiLang : DEFAULT_UI_LANG)).catch(() => undefined)

// Packs des fêtes (v0.13) d'abord : ceux dont j'ai des cartes doivent être installés avant la création des cartes.
export const packsReady: Promise<void> = syncFetePacks()
  .then(() => syncEmbeddedPacks(EMBEDDED_PACKS))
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
