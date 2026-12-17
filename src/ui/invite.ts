// Action Svelte « invitation » : joue une fois l'animation d'invitation sur une carte de jeu (maquette A, Clin d'œil de Vulpița).
// Attend la fin des pages d'ouverture (musique d'ouverture, jour de fête, célébrations), puis que la carte soit à l'écran.
// « Réduire les animations » : pas de mouvement, la pastille « +1 cœur » reste fixe.
const still = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
const overlay = () => !!document.querySelector('[aria-modal="true"], .ouv')

export function invite(node: HTMLElement, p: { on: boolean; delay?: number }) {
  let started = false
  let off: (() => void) | undefined
  function start(delay: number) {
    started = true
    const timers: number[] = []
    let io: IntersectionObserver | undefined
    const show = () => {
      if (still()) { node.classList.add('inv-still'); return }
      timers.push(window.setTimeout(() => {
        node.classList.add('inv-on')
        timers.push(window.setTimeout(() => node.classList.remove('inv-on'), 3400))
      }, delay * 1000))
    }
    const watch = () => {
      if (typeof IntersectionObserver === 'undefined') return show()
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io?.disconnect(); show() } }, { threshold: 0.6 })
      io.observe(node)
    }
    let tries = 0
    const wait = () => {
      if (overlay() && tries++ < 40) timers.push(window.setTimeout(wait, 400))
      else timers.push(window.setTimeout(watch, 300))
    }
    wait()
    off = () => { timers.forEach(clearTimeout); io?.disconnect() }
  }
  if (p.on) start(p.delay ?? 0)
  return {
    update(n: { on: boolean; delay?: number }) { if (n.on && !started) start(n.delay ?? 0) },
    destroy() { off?.() },
  }
}
