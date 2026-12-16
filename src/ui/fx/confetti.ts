// Confettis en salve, lancés d'un point de l'écran (v0.16.3) : « Excellent » au clic sur Valider, combos.
// Canvas posé par-dessus la page le temps de la salve, puis retiré. Rien si l'animation est réduite.
import { CONFETTIS, type ConfettisId } from '../cosmetiques'
import { lookNow } from '../look'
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

export function confetti(at: { x: number; y: number } = originOf(), n = 70, base = COLS, forced?: string): void {
  if (reducedMotion()) return
  const { colors, round } = confettiStyle(base, forced)
  const c = document.createElement('canvas')
  c.setAttribute('aria-hidden', 'true')
  c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:50'
  document.body.appendChild(c)
  const ctx = c.getContext('2d')
  if (!ctx) return c.remove()
  const dpr = Math.min(2, devicePixelRatio || 1)
  const W = innerWidth, H = innerHeight
  c.width = W * dpr
  c.height = H * dpr
  ctx.scale(dpr, dpr)
  const parts = Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
    const v = 7 + Math.random() * 8
    return {
      x: at.x + (Math.random() - 0.5) * 40, y: at.y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      w: 4 + Math.random() * 5, h: 6 + Math.random() * 6,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
      col: colors[Math.floor(Math.random() * colors.length)],
    }
  })
  const t0 = performance.now()
  const step = (t: number) => {
    const age = (t - t0) / 1000
    ctx.clearRect(0, 0, W, H)
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 1.1) / 0.6)
    for (const p of parts) {
      p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col
      if (round) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.55, 0, Math.PI * 2); ctx.fill() } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1); ctx.restore()
    }
    if (age < 1.7) requestAnimationFrame(step)
    else c.remove()
  }
  requestAnimationFrame(step)
}
