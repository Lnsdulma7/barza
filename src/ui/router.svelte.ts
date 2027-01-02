// Routeur par hash (compatible GitHub Pages et hors-ligne) : #/reviser, #/profil…
import { stopSpeech } from './speech'

export const TABS = [
  { id: 'accueil' },
  { id: 'reviser' },
  { id: 'apprendre' },
  { id: 'lire' },
  { id: 'social' },
  { id: 'profil' },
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

/** Écrans traversés, rangés par position dans l'historique du navigateur : permet au retour d'une page
 *  (mémo, leçon) de ramener là d'où l'on vient. Vide après un rechargement : le retour suit alors son repli. */
const trail: string[] = []
let index = (history.state as { i?: number } | null)?.i ?? 0
history.replaceState({ ...history.state, i: index }, '')
trail[index] = location.hash

function record() {
  const known = (history.state as { i?: number } | null)?.i
  if (known === undefined) {
    index += 1
    trail.length = index
    history.replaceState({ ...history.state, i: index }, '')
  } else index = known
  trail[index] = location.hash
}

/** Écran précédent de l'historique, sous la forme « apprendre/grammaire/memo » ('' s'il est inconnu). */
export function previousScreen(): string {
  return (trail[index - 1] ?? '').replace(/^#\/?/, '')
}

window.addEventListener('hashchange', (e) => {
  // Changer d'écran coupe la voix (2026-12-10).
  stopSpeech()
  record()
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
  history.replaceState({ i: index }, '', sub ? `#/${tab}/${sub}` : `#/${tab}`)
  trail[index] = location.hash
  Object.assign(route, parse())
}
