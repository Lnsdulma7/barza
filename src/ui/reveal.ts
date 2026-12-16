// Fondu montant au défilement (lot 20, VALIDÉ le 2026-12-12) : la section monte de quelques pixels en apparaissant,
// une seule fois. Rien si « Réduire les animations » (classe reduce-motion) ou prefers-reduced-motion.
let io: IntersectionObserver | undefined

function observer() {
  io ??= new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('rv-in'); io?.unobserve(e.target) }
  }, { threshold: 0.12 })
  return io
}

const still = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches

export function reveal(node: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || still()) return
  // Déjà visible au chargement : pas d'animation (on ne fait pas clignoter le haut de l'écran).
  const r = node.getBoundingClientRect()
  if (r.top < innerHeight * 0.9) return
  node.classList.add('rv')
  observer().observe(node)
  return { destroy: () => io?.unobserve(node) }
}
