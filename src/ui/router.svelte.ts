// Routeur par hash (compatible GitHub Pages et hors-ligne) : #/reviser, #/profil…
export const TABS = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'reviser', label: 'Réviser' },
  { id: 'apprendre', label: 'Apprendre' },
  { id: 'lire', label: 'Lire & parler' },
  { id: 'profil', label: 'Profil' },
] as const

export type TabId = (typeof TABS)[number]['id']

function current(): TabId {
  const id = location.hash.replace(/^#\/?/, '').split('/')[0]
  return (TABS.some((t) => t.id === id) ? id : 'accueil') as TabId
}

export const route = $state({ tab: current() })

window.addEventListener('hashchange', () => {
  route.tab = current()
})

export function go(tab: TabId) {
  location.hash = `#/${tab}`
}
