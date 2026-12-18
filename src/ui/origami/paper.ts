// Confettis en papier (v0.43) : carrés, rectangles et triangles qui se retournent en tombant (face claire, puis face ombrée
// quand la pièce est vue de dos). Un seul moteur pour toute l'app : fx/confetti.ts (salves) et arrivee/anim.ts (pages plein écran).
// Rien n'est dessiné si l'animation est réduite (décidé par l'appelant). Particules plafonnées pour rester fluide.
import { shade } from './prims.js'

export const MAX_PARTICULES = 420

export type PaperKind = 'p' | 'tri' | 'ruban' | 'etoile'

export interface PaperPiece {
  x: number; y: number; vx: number; vy: number; g: number
  r: number; vr: number
  /** Phase du retournement : cos(f) < 0 = on voit le dos. */
  f: number; vf: number
  s: number; k: PaperKind
  c: string; c2: string
  life: number; max: number
}

export interface PaperOpts {
  n?: number
  colors: string[]
  /** Vitesse de départ moyenne et poussée vers le haut. */
  speed?: number
  up?: number
  gravity?: number
  size?: number
  /** Ronds du vestiaire : des pastilles de papier au lieu de rectangles. */
  round?: boolean
  /** Éventail de lancement : angle central (radians) et ouverture ; sinon tous azimuts. */
  angle?: number
  spread?: number
  /** Durée de vie en images (60 i/s). */
  life?: number
}

const KINDS: PaperKind[] = ['p', 'tri', 'p', 'ruban']

/** Crée les pièces d'une salve. Pure (hors Math.random), donc testable. */
export function makePieces(x: number, y: number, o: PaperOpts, rnd: () => number = Math.random): PaperPiece[] {
  const n = Math.max(0, Math.min(o.n ?? 70, MAX_PARTICULES))
  const out: PaperPiece[] = []
  for (let i = 0; i < n; i++) {
    const a = o.angle === undefined ? rnd() * Math.PI * 2 : o.angle + (rnd() - 0.5) * (o.spread ?? 1.9)
    const v = (o.speed ?? 8) * (0.35 + rnd() * 0.75)
    const c = o.colors[i % o.colors.length] ?? '#ffffff'
    out.push({
      x: x + (rnd() - 0.5) * 30, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 3), g: o.gravity ?? 0.2,
      r: rnd() * 6, vr: (rnd() - 0.5) * 0.3, f: rnd() * 6, vf: 0.12 + rnd() * 0.22,
      s: (5 + rnd() * 6) * (o.size ?? 1), k: o.round ? 'etoile' : KINDS[Math.floor(rnd() * KINDS.length)],
      c, c2: shade(c, 0.62), life: 0, max: o.life ?? 130 + rnd() * 50,
    })
  }
  return out
}

/** Dessine une pièce (face claire si cos(f) > 0, sinon dos ombré, écrasée par le retournement). */
export function drawPiece(ctx: CanvasRenderingContext2D, q: PaperPiece): void {
  const cf = Math.cos(q.f)
  ctx.save()
  ctx.translate(q.x, q.y)
  ctx.rotate(q.r)
  ctx.scale(1, Math.max(0.08, Math.abs(cf)) * (cf < 0 ? -1 : 1))
  ctx.fillStyle = cf > 0 ? q.c : q.c2
  ctx.beginPath()
  const s = q.s
  if (q.k === 'tri') { ctx.moveTo(0, -s * 0.6); ctx.lineTo(s * 0.55, s * 0.4); ctx.lineTo(-s * 0.55, s * 0.4) }
  else if (q.k === 'ruban') ctx.rect(-s * 0.7, -s * 0.18, s * 1.4, s * 0.36)
  else if (q.k === 'etoile') ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2)
  else ctx.rect(-s / 2, -s * 0.35, s, s * 0.7)
  ctx.fill()
  if (cf > 0 && q.k !== 'etoile') { ctx.strokeStyle = 'rgba(255,255,255,.33)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.5, 0); ctx.stroke() }
  ctx.restore()
}

/** Avance les pièces d'une image ; renvoie celles qui vivent encore. */
export function stepPieces(list: PaperPiece[], H: number): PaperPiece[] {
  const keep: PaperPiece[] = []
  for (const q of list) {
    q.life++
    q.vx *= 0.985
    q.vy = Math.min(3.4, q.vy * 0.985 + q.g)
    q.x += q.vx + Math.sin(q.f * 0.5) * 0.4
    q.y += q.vy
    q.r += q.vr
    q.f += q.vf
    if (q.y < H + 30 && q.life < q.max) keep.push(q)
  }
  return keep
}

/** Une scène de papier sur un canvas déjà posé dans la page (taille réelle, densité plafonnée à 2). */
export class PaperStage {
  private ctx: CanvasRenderingContext2D | null
  private list: PaperPiece[] = []
  private raf = 0
  private dead = false
  private W = 0
  private H = 0
  private dpr = 1
  /** Appelé quand la dernière pièce a disparu (le canvas d'une salve se retire alors). */
  onDone?: () => void
  constructor(private cv: HTMLCanvasElement) {
    this.ctx = cv.getContext('2d')
    this.resize()
  }
  resize() {
    const r = this.cv.getBoundingClientRect()
    this.dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1)
    this.W = r.width || this.cv.clientWidth || 360
    this.H = r.height || this.cv.clientHeight || 640
    this.cv.width = Math.max(1, Math.round(this.W * this.dpr))
    this.cv.height = Math.max(1, Math.round(this.H * this.dpr))
  }
  burst(x: number, y: number, o: PaperOpts) {
    if (!this.ctx || this.dead) return
    const room = MAX_PARTICULES - this.list.length
    if (room <= 0) return
    this.list.push(...makePieces(x, y, { ...o, n: Math.min(o.n ?? 70, room) }))
    if (!this.raf) this.raf = requestAnimationFrame(this.frame)
  }
  private frame = () => {
    const c = this.ctx
    if (!c || this.dead) return
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    c.clearRect(0, 0, this.W, this.H)
    this.list = stepPieces(this.list, this.H)
    for (const q of this.list) {
      const fade = q.max - q.life < 24 ? (q.max - q.life) / 24 : 1
      c.globalAlpha = Math.max(0, fade)
      drawPiece(c, q)
    }
    c.globalAlpha = 1
    this.raf = this.list.length ? requestAnimationFrame(this.frame) : 0
    if (!this.list.length) { c.clearRect(0, 0, this.W, this.H); this.onDone?.() }
  }
  get count() { return this.list.length }
  dispose() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    this.list = []
  }
}
