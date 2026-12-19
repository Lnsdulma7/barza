// Performance (v0.52) : met en pause les animations d'un bloc animé lourd (scène du feu de l'accueil).
// - Hors écran : pause complète, rendu identique quand on revient (le navigateur n'a plus rien à redessiner).
// - Pendant que le doigt fait défiler la page (option `defilement`) : pause le temps du geste, reprise 250 ms
//   après le dernier mouvement. Libère le téléphone pour un défilement fluide.
// Utilisation : <div use:endormir={{ defilement: true }}>…</div>. La classe `endormi` gèle toutes les animations
// CSS du bloc (voir app.css).
let io: IntersectionObserver | undefined
const MARGE = '120px'
const REPRISE_MS = 250

const horsEcran = new WeakSet<Element>()
const defileurs = new Set<Element>()
let defile = false
let reprise: ReturnType<typeof setTimeout> | undefined

function maj(node: Element) {
  node.classList.toggle('endormi', horsEcran.has(node) || (defile && defileurs.has(node)))
}

function observer() {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) horsEcran.delete(e.target)
        else horsEcran.add(e.target)
        maj(e.target)
      }
    },
    { rootMargin: `${MARGE} 0px` },
  )
  return io
}

function onScroll() {
  if (!defile) {
    defile = true
    for (const n of defileurs) maj(n)
  }
  clearTimeout(reprise)
  reprise = setTimeout(() => {
    defile = false
    for (const n of defileurs) maj(n)
  }, REPRISE_MS)
}

export function endormir(node: Element, opts: { defilement?: boolean } = {}) {
  const o = typeof IntersectionObserver === 'undefined' ? undefined : observer()
  o?.observe(node)
  if (opts.defilement) {
    if (defileurs.size === 0) addEventListener('scroll', onScroll, { passive: true, capture: true })
    defileurs.add(node)
  }
  return {
    destroy() {
      o?.unobserve(node)
      horsEcran.delete(node)
      if (defileurs.delete(node) && defileurs.size === 0) removeEventListener('scroll', onScroll, { capture: true })
      node.classList.remove('endormi')
    },
  }
}
