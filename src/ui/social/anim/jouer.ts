// Lance une partition. Un premier toucher pendant l'animation la termine, sans rien actionner.
import { reducedMotion } from '../../fx/confetti'
import { partition, type Partition } from './partition'

/** Retourne la fonction qui arrête et nettoie la scène. Rien n'est animé si les animations sont réduites. */
export function jouer(racine: HTMLElement, ecrire: (p: Partition) => void): () => void {
  if (reducedMotion() || !racine.animate) return () => undefined
  const p = partition(racine)
  ecrire(p)
  p.evenements.sort((a, b) => a.t - b.t)
  // La scène dure au moins jusqu'à son dernier évènement.
  p.duree = Math.max(p.duree, p.evenements.at(-1)?.t ?? 0)
  const avancer = (t: number) => {
    for (const e of p.evenements) {
      if (!e.fait && t >= e.t) {
        e.fait = true
        e.agir()
      }
    }
    for (const f of p.images) f(t)
  }
  let enCours = true
  let image = 0
  const debut = performance.now()
  const terminer = () => {
    if (!enCours) return
    enCours = false
    cancelAnimationFrame(image)
    removeEventListener('click', toucher, true)
    // Une animation sans fin ne se « termine » pas : on l'annule.
    for (const a of p.animations) {
      try {
        a.finish()
      } catch {
        a.cancel()
      }
    }
    avancer(1e6)
  }
  const toucher = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
    terminer()
  }
  const boucle = (maintenant: number) => {
    if (!enCours) return
    const t = maintenant - debut
    avancer(Math.max(0, t))
    if (t < p.duree) image = requestAnimationFrame(boucle)
    else {
      enCours = false
      removeEventListener('click', toucher, true)
    }
  }
  addEventListener('click', toucher, true)
  avancer(0)
  image = requestAnimationFrame(boucle)
  return () => {
    terminer()
    for (const a of p.animations) a.cancel()
    for (const el of p.ajouts) el.remove()
  }
}
