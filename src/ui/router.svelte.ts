// Routeur par hash (compatible GitHub Pages et hors-ligne) : #/reviser, #/profil…
import { stopSpeech } from './speech'

export const TABS = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'reviser', label: 'Réviser' },
  { id: 'apprendre', label: 'Apprendre' },
  { id: 'lire', label: 'Lire & parler' },
  { id: 'profil', label: 'Profil' },
] as const

export type TabId = (typeof TABS)[number]['id']

function parse(): { tab: TabId; sub: string } {
  const [id, ...rest] = location.hash.replace(/^#\/?/, '').split('/')
  const tab = (TABS.some((t) => t.id === id) ? id : 'accueil') as TabId
  return { tab, sub: rest.join('/') }
}

/** Onglet courant et sous-écran éventuel (#/reviser/session → tab « reviser », sub « session »). */
export const route = $state({ ...parse(), origin: '' })

/** Écran d'où l'on est venu vers un sous-écran du Profil depuis l'accueil (cœurs, boutique, vestiaire, fêtes) :
 *  le bouton retour y ramène (« #/accueil »), au lieu du Profil. Vide si l'on vient du Profil. */
export function backOrigin(): string {
  return route.tab === 'profil' ? route.origin : ''
}

window.addEventListener('hashchange', (e) => {
  // Changer d'écran coupe la voix (2026-12-10).
  stopSpeech()
  const prev = new URL(e.oldURL).hash.replace(/^#\/?/, '').split('/')
  const next = parse()
  if (next.tab === 'profil' && next.sub) {
    if (prev[0] === 'accueil' || prev[0] === '') route.origin = '#/' + (prev.filter(Boolean).join('/') || 'accueil')
    else if (!(prev[0] === 'profil' && prev[1])) route.origin = ''
  } else route.origin = ''
  Object.assign(route, next)
  window.scrollTo(0, 0)
})

export function go(tab: TabId, sub = '') {
  location.hash = sub ? `#/${tab}/${sub}` : `#/${tab}`
}

/** Remplace l'écran courant sans ajouter d'entrée à l'historique (fin de session…). */
export function replace(tab: TabId, sub = '') {
  history.replaceState(null, '', sub ? `#/${tab}/${sub}` : `#/${tab}`)
  Object.assign(route, parse())
}
