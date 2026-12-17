// Petits outils d'animation des pages d'arrivée (v0.40) : minuteries et boucles à annuler d'un coup, confettis en pixels.
export class Timeline {
  private timers: ReturnType<typeof setTimeout>[] = []
  private stops: (() => void)[] = []
  disposed = false

  /** Appelle f dans `ms` millisecondes. */
  at(ms: number, f: () => void) {
    this.timers.push(setTimeout(() => { if (!this.disposed) f() }, ms))
  }

  /** Boucle d'images (dt en secondes) ; f renvoie false pour s'arrêter. S'arrête seule après `maxS` secondes si indiqué. */
  loop(f: (dt: number, t: number) => boolean | void, maxS = 0) {
    let last = performance.now()
    const t0 = last
    let id = 0
    const step = (n: number) => {
      if (this.disposed) return
      if (maxS && (n - t0) / 1000 > maxS) return
      if (f(Math.min(0.1, (n - last) / 1000), (n - t0) / 1000) === false) return
      last = n
      id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    this.stops.push(() => cancelAnimationFrame(id))
  }

  dispose() {
    this.disposed = true
    this.timers.forEach(clearTimeout)
    this.stops.forEach((s) => s())
    this.timers = []
    this.stops = []
  }
}

const COLS = ['#ef6a5c', '#e9b872', '#ffd23f', '#8fc489', '#b48ce6', '#86b4dc', '#f6eee4']

/** Confettis et étincelles en pixels sur un canvas de 1 pixel = 2 pixels d'écran. Rien si l'animation est réduite. */
export class Confetti {
  private ctx: CanvasRenderingContext2D | null
  private P: { x: number; y: number; vx: number; vy: number; g: number; c: number; l: number; ph: number; k: 'r' | 's' | 'p' }[] = []
  private raf = 0
  private colors: string[][] = []
  private dead = false
  constructor(private cv: HTMLCanvasElement, private rm: boolean) {
    this.ctx = cv.getContext('2d')
    const r = cv.getBoundingClientRect()
    cv.width = Math.max(1, Math.round(r.width / 2))
    cv.height = Math.max(1, Math.round(r.height / 2))
  }

  burst(x: number, y: number, n = 70, cols = COLS, kind: 'r' | 's' | 'p' = 'r', sp = 3.2, g = 0.09) {
    if (this.rm || !this.ctx || this.dead) return
    this.colors.push(cols)
    const ci = this.colors.length - 1
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const s = (0.4 + Math.random()) * sp
      this.P.push({ x: x / 2, y: y / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * 0.6, g, c: ci * 100 + (i % cols.length), l: 90 + Math.random() * 60, ph: Math.random() * 6, k: kind })
    }
    if (!this.raf) this.loop()
  }

  private loop = () => {
    const c = this.ctx
    if (!c || this.dead) return
    c.clearRect(0, 0, this.cv.width, this.cv.height)
    this.P = this.P.filter((p) => p.l-- > 0 && p.y < this.cv.height + 10)
    for (const p of this.P) {
      p.vy += p.g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.ph += 0.25
      c.fillStyle = this.colors[Math.floor(p.c / 100)][p.c % 100]
      if (p.k === 'r') {
        const w = Math.abs(Math.sin(p.ph)) > 0.5 ? 2 : 1
        c.fillRect(p.x | 0, p.y | 0, w, 3 - w + 1)
      } else if (p.k === 's') {
        c.globalAlpha = Math.min(1, p.l / 20)
        c.fillRect(p.x | 0, p.y | 0, 1, 1)
        if (p.l % 6 < 3) { c.fillRect((p.x | 0) - 1, p.y | 0, 3, 1); c.fillRect(p.x | 0, (p.y | 0) - 1, 1, 3) }
        c.globalAlpha = 1
      } else {
        c.globalAlpha = Math.min(1, p.l / 15)
        c.fillRect(p.x | 0, p.y | 0, 2, 2)
        c.globalAlpha = 1
      }
    }
    this.raf = this.P.length ? requestAnimationFrame(this.loop) : 0
  }

  dispose() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    this.P = []
  }
}
