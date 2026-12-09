// Routeur par hash (compatible GitHub Pages et hors-ligne) : #/reviser, #/profil…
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
export const route = $state(parse())

window.addEventListener('hashchange', () => {
  Object.assign(route, parse())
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
