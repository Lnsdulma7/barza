// Confettis en salve, lancés d'un point de l'écran (v0.16.3) : « Excellent » au clic sur Valider, combos.
// Depuis v0.43 : confettis en papier qui se retournent (ui/origami/paper.ts). Canvas posé par-dessus la page le temps de la salve,
// puis retiré. Rien si l'animation est réduite. Les confettis du vestiaire gardent leurs couleurs (et leur forme ronde).
import { CONFETTIS, type ConfettisId } from '../cosmetiques'
import { lookNow } from '../look'
import { PaperStage } from '../origami/paper'
const COLS = ['#b48ce6', '#e9b872', '#f6eee4', '#ef6a5c', '#8fc489', '#8fcbea']

export function reducedMotion(): boolean {
  if (typeof document === 'undefined') return true
  return document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Point de départ : le centre haut d'un élément, ou à défaut le bas de l'écran (bouton Valider). */
export function originOf(el?: Element | null): { x: number; y: number } {
  if (el) {
    const r = el.getBoundingClientRect()
    if (r.width) return { x: r.left + r.width / 2, y: r.top + 4 }
  }
  return { x: innerWidth / 2, y: innerHeight - 110 }
}

/** Couleurs et forme des confettis : ceux du vestiaire s'ils sont portés, sinon les habituels. */
export function confettiStyle(base = COLS, forced?: string): { colors: string[]; round: boolean } {
  const c = CONFETTIS[(forced ?? lookNow().confettis) as ConfettisId]
  return c ? { colors: c.couleurs, round: c.rond } : { colors: base, round: false }
}

export function confetti(at: { x: number; y: number } = originOf(), n = 70, base = COLS, forced?: string, shot?: { angle?: number; spread?: number; speed?: number }): void {
  if (reducedMotion()) return
  const { colors, round } = confettiStyle(base, forced)
  const c = document.createElement('canvas')
  c.setAttribute('aria-hidden', 'true')
  c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:50'
  document.body.appendChild(c)
  const stage = new PaperStage(c)
  stage.onDone = () => { stage.dispose(); c.remove() }
  stage.burst(at.x, at.y, { n, colors, round, speed: shot?.speed ?? 11, up: 0, gravity: 0.3, angle: shot?.angle ?? -Math.PI / 2, spread: shot?.spread ?? 1.9 })
}
