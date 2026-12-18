// Petits outils d'animation des pages d'arrivée (v0.40) : minuteries et boucles à annuler d'un coup, confettis en papier.
import { PaperStage } from '../origami/paper'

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

/** Confettis (v0.43 : en papier) et étincelles sur un canvas plein écran. Rien si l'animation est réduite.
 *  Types de salve : 'r' confettis, 'p' éclats ronds de papier (poussière, éclats de glace), 's' étincelles. Coordonnées en pixels d'écran. */
export class Confetti {
  private stage: PaperStage | null = null
  private dead = false
  constructor(cv: HTMLCanvasElement, private rm: boolean) {
    if (!rm) this.stage = new PaperStage(cv)
  }

  burst(x: number, y: number, n = 70, cols = COLS, kind: 'r' | 's' | 'p' = 'r', sp = 3.2, g = 0.09) {
    if (this.rm || !this.stage || this.dead) return
    // Anciennes vitesses en pixels de canvas à demi-résolution : on les double pour l'écran.
    const speed = sp * 2.4
    if (kind === 's') this.stage.burst(x, y, { n: Math.min(n, 40), colors: cols, speed: speed * 0.7, up: 0.6, gravity: g * 1.2, size: 0.55, life: 60 })
    else if (kind === 'p') this.stage.burst(x, y, { n, colors: cols, speed, up: speed * 0.3, gravity: g * 2, size: 0.8, round: true, life: 110 })
    else this.stage.burst(x, y, { n, colors: cols, speed, up: speed * 0.4, gravity: g * 2.2, life: 150 })
  }

  dispose() {
    this.dead = true
    this.stage?.dispose()
    this.stage = null
  }
}
