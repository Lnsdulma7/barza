// Performance (v0.52) : met en pause les animations d'un bloc animé lourd (scène du feu de l'accueil).
// - Hors écran : pause complète, rendu identique quand on revient (le navigateur n'a plus rien à redessiner).
// - Pendant que le doigt fait défiler la page (option `defilement`) : pause le temps du geste, reprise 250 ms
//   après le dernier mouvement. Libère le téléphone pour un défilement fluide.
// - Pendant un toucher (option `toucher`) : pause dès le doigt posé, reprise 1,2 s après le dernier toucher. Le téléphone
//   sert d'abord la réponse au toucher (changement de page, bouton) au lieu de redessiner la scène en même temps.
// - Téléphone trop lent (option `economie`) : si les images arrivent en retard pendant les premières secondes, la scène reste
//   figée dans sa pose (voir `mesurerFluidite`).
// Utilisation : <div use:endormir={{ defilement: true, toucher: true }}>…</div>. La classe `endormi` gèle toutes les animations
// CSS du bloc (voir app.css).
let io: IntersectionObserver | undefined
const MARGE = '120px'
const REPRISE_MS = 250
const REPRISE_TOUCHER_MS = 1200

const horsEcran = new WeakSet<Element>()
const defileurs = new Set<Element>()
const toucheurs = new Set<Element>()
let defile = false
let touche = false
let reprise: ReturnType<typeof setTimeout> | undefined
let repriseToucher: ReturnType<typeof setTimeout> | undefined

function maj(node: Element) {
  node.classList.toggle('endormi', horsEcran.has(node) || (defile && defileurs.has(node)) || (touche && toucheurs.has(node)))
}

function onToucher(e: Event) {
  // Un toucher sur la scène elle-même (Barza qui saute) doit rester animé : on ne la met pas en pause.
  const cible = e.target as Node | null
  for (const n of toucheurs) if (cible && n.contains(cible)) return
  if (!touche) {
    touche = true
    for (const n of toucheurs) maj(n)
  }
  clearTimeout(repriseToucher)
  repriseToucher = setTimeout(() => {
    touche = false
    for (const n of toucheurs) maj(n)
  }, REPRISE_TOUCHER_MS)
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

export function endormir(node: Element, opts: { defilement?: boolean; toucher?: boolean } = {}) {
  const o = typeof IntersectionObserver === 'undefined' ? undefined : observer()
  o?.observe(node)
  if (opts.defilement) {
    if (defileurs.size === 0) addEventListener('scroll', onScroll, { passive: true, capture: true })
    defileurs.add(node)
  }
  if (opts.toucher) {
    if (toucheurs.size === 0) addEventListener('pointerdown', onToucher, { passive: true, capture: true })
    toucheurs.add(node)
  }
  return {
    destroy() {
      o?.unobserve(node)
      horsEcran.delete(node)
      if (defileurs.delete(node) && defileurs.size === 0) removeEventListener('scroll', onScroll, { capture: true })
      if (toucheurs.delete(node) && toucheurs.size === 0) {
        removeEventListener('pointerdown', onToucher, { capture: true })
        clearTimeout(repriseToucher)
        touche = false
      }
      node.classList.remove('endormi')
    },
  }
}
