// Explosions de papier des jeux de cartes (v0.58, choix de Léo le 2026-12-20) : « Supernova » pour Associe les paires,
// « Collision » pour Hora perechilor, en origami (éclats et étoiles de papier plié, rayons et onde plats, éclair blanc).
// Un seul canvas plein écran, posé le temps de l'effet puis retiré. Rien n'est dessiné si l'animation est réduite
// (les appelants gardent alors le son et la couleur). Particules plafonnées pour rester fluide.
import { reducedMotion } from './confetti'

/** Couleurs vives de papier : [face claire, face ombrée]. */
export const ORI: readonly (readonly [string, string])[] = [
  ['#ffd84a', '#e0a516'], ['#ff7aa8', '#d4467a'], ['#5fd3ff', '#2394c9'], ['#8ae66a', '#47a832'],
  ['#b08cff', '#7a52d8'], ['#fffdf8', '#d6ccbb'], ['#ff8a3c', '#d4561a'],
]
const MAX = 520

interface Pt { k: 'pt'; x: number; y: number; vx: number; vy: number; g: number; life: number; age: number; s: number; col: readonly [string, string]; star: boolean; r: number; vr: number }
interface Ring { k: 'ring'; x: number; y: number; max: number; life: number; age: number; col: readonly [string, string] }
interface Rays { k: 'rays'; x: number; y: number; n: number; len: number; life: number; age: number; rot: number; col: readonly [string, string] }
type Item = Pt | Ring | Rays

let cv: HTMLCanvasElement | undefined
let items: Item[] = []
let raf = 0

function ensure(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null
  if (!cv || !cv.isConnected) {
    cv = document.createElement('canvas')
    cv.setAttribute('aria-hidden', 'true')
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:9990'
    document.body.appendChild(cv)
  }
  const d = Math.min(2, devicePixelRatio || 1)
  const w = Math.round(innerWidth * d), h = Math.round(innerHeight * d)
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
  return cv.getContext('2d')
}

function run() {
  if (raf) return
  raf = requestAnimationFrame(frame)
}

function frame() {
  raf = 0
  const g = ensure()
  if (!g || !cv) return
  const d = Math.min(2, devicePixelRatio || 1)
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, innerWidth, innerHeight)
  const keep: Item[] = []
  for (const o of items) {
    o.age++
    const k = o.age / o.life
    if (k >= 1) continue
    keep.push(o)
    if (o.k === 'pt') {
      o.vx *= 0.96; o.vy = o.vy * 0.96 + o.g; o.x += o.vx; o.y += o.vy; o.r += o.vr
      g.save(); g.translate(o.x, o.y); g.rotate(o.r); g.globalAlpha = 1 - k * k
      const s = o.s, [c1, c2] = o.col
      if (o.star) {
        for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? c2 : c1; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * (i % 2 ? 0.9 : 2.2), 0); g.lineTo(s * 0.6, s * 0.6); g.fill() }
      } else {
        g.fillStyle = c1; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.9, s * 0.7); g.lineTo(0, s * 0.3); g.fill()
        g.fillStyle = c2; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 0.3); g.lineTo(-s * 0.9, s * 0.7); g.fill()
      }
      g.restore()
    } else if (o.k === 'ring') {
      const r = o.max * (1 - Math.pow(1 - k, 3)), n = 18
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k
        g.save(); g.translate(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.globalAlpha = 1 - k
        g.fillStyle = i % 2 ? o.col[0] : o.col[1]; g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 6); g.lineTo(-7, 6); g.fill(); g.restore()
      }
    } else {
      const al = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, len = o.len * (0.4 + k * 0.8)
      g.save(); g.translate(o.x, o.y); g.rotate(o.rot + k * 0.9); g.globalAlpha = al * 0.6
      for (let i = 0; i < o.n; i++) {
        g.rotate((Math.PI * 2) / o.n); g.fillStyle = i % 2 ? o.col[0] : o.col[1]
        g.beginPath(); g.moveTo(0, 0); g.lineTo(len, -len * 0.05); g.lineTo(len, len * 0.05); g.fill()
      }
      g.restore()
    }
  }
  items = keep
  g.globalAlpha = 1
  if (items.length) raf = requestAnimationFrame(frame)
  else { cv?.remove(); cv = undefined }
}

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]

export interface At { x: number; y: number }

/** Gerbe d'éclats de papier (triangles pliés et quelques étoiles). `up` les pousse vers le haut au départ. */
export function boomBurst(at: At, o: { n?: number; sp?: number; life?: number; up?: number; cols?: readonly (readonly [string, string])[] } = {}) {
  if (reducedMotion() || !ensure()) return
  const n = Math.min(o.n ?? 40, MAX - items.length)
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (o.sp ?? 6) * (0.35 + Math.random() * 0.75)
    items.push({ k: 'pt', x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 0), g: 0.06, life: (o.life ?? 60) * (0.6 + Math.random() * 0.6), age: 0, s: 6.5 * (0.6 + Math.random() * 0.8), col: pick(o.cols ?? ORI), star: Math.random() < 0.18, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 })
  }
  run()
}

/** Onde de triangles qui s'écarte du point. */
export function boomRing(at: At, max = 130, life = 34, col: readonly [string, string] = pick(ORI)) {
  if (reducedMotion() || !ensure()) return
  items.push({ k: 'ring', x: at.x, y: at.y, max, life, age: 0, col })
  run()
}

/** Rayons plats qui tournent autour du point. */
export function boomRays(at: At, len = 170, life = 44, n = 12, col: readonly [string, string] = ORI[0]) {
  if (reducedMotion() || !ensure()) return
  items.push({ k: 'rays', x: at.x, y: at.y, n, len, life, age: 0, rot: Math.random() * 3, col })
  run()
}

/** Éclair blanc doux centré sur le point. `radius` (px) le garde local ; sans lui, il couvre une grande part de l'écran. */
export function boomFlash(at: At, a = 0.9, ms = 380, radius?: number) {
  if (reducedMotion()) return
  const f = document.createElement('div')
  f.setAttribute('aria-hidden', 'true')
  f.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:9989;background:radial-gradient(circle at ${at.x}px ${at.y}px,rgba(255,250,220,${a}) 0,rgba(255,250,220,${a * 0.45}) ${radius ? radius * 0.4 + 'px' : '22%'},transparent ${radius ? radius + 'px' : '62%'})`
  document.body.appendChild(f)
  f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }).finished.then(() => f.remove(), () => f.remove())
}

/** Tremblement bref d'un élément. */
export function boomShake(el: Element | null | undefined, a = 6) {
  if (reducedMotion() || !el) return
  el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${a}px,${-a / 2}px)` }, { transform: `translate(${-a}px,${a / 2}px)` }, { transform: `translate(${a / 2}px,0)` }, { transform: 'translate(0,0)' }], { duration: 300 })
}

/** Mot géant qui surgit au centre de l'écran (« Parfait ! »). */
export function boomWord(txt: string, at: At = { x: innerWidth / 2, y: innerHeight * 0.42 }) {
  if (reducedMotion()) return
  const b = document.createElement('div')
  b.setAttribute('aria-hidden', 'true')
  b.textContent = txt
  b.style.cssText = `position:fixed;left:${at.x}px;top:${at.y}px;z-index:9991;pointer-events:none;font-size:44px;font-weight:800;white-space:nowrap;color:#fff;text-shadow:0 0 18px rgba(255,220,120,.9),0 0 40px rgba(255,160,60,.6)`
  document.body.appendChild(b)
  b.animate([
    { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
    { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.75 },
    { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 0 },
  ], { duration: 2000, easing: 'ease-out' }).finished.then(() => b.remove(), () => b.remove())
}

export function centerOf(el: Element): At {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

/**
 * Supernova d'une paire : éclair local, onde, rayons courts et gerbe de la couleur k. Allégée le 2026-12-23 (demande de Léo :
 * les autres mots doivent rester lisibles et touchables pendant l'effet), donc sans éclair plein écran ni tremblement.
 */
export function supernova(at: At, k: number) {
  boomFlash(at, 0.5, 220, 110)
  boomRing(at, 80, 24, ORI[k % ORI.length])
  boomRays(at, 80, 22, 10, ORI[k % ORI.length])
  boomBurst(at, { n: 20, sp: 4.5, life: 34 })
}

/** Supernova géante de fin d'exercice : trois vagues, rayons plein écran, mot « Parfait ! » si la série est sans faute. */
export function superFinal(at: At, perfect: boolean, shakeEl?: Element | null) {
  boomFlash(at, 1, 900)
  boomRays(at, Math.max(innerWidth, innerHeight), 110, 16)
  boomShake(shakeEl, 8)
  for (let w = 0; w < 3; w++) {
    setTimeout(() => { boomRing(at, innerWidth * 0.7, 40); boomBurst(at, { n: 70, sp: 9 - w, life: 80 }) }, w * 260)
  }
  if (perfect) boomWord('Parfait !')
}

/** Cartes qui foncent au centre et s'y percutent : clones fixés qui volent, puis `onHit`, puis les originales reviennent. */
export function collide(els: HTMLElement[], at: At, ms: number, onHit: () => void) {
  if (reducedMotion() || !els.length) { onHit(); return }
  let hit = false
  for (const x of els) {
    const r = x.getBoundingClientRect()
    const d = x.cloneNode(true) as HTMLElement
    d.setAttribute('aria-hidden', 'true')
    d.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;aspect-ratio:auto;z-index:9980;pointer-events:none`
    document.body.appendChild(d)
    x.style.visibility = 'hidden'
    const dx = at.x - (r.left + r.width / 2), dy = at.y - (r.top + r.height / 2)
    d.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx * 0.9}px,${dy * 0.9}px) scale(1.15) rotate(${dx > 0 ? 12 : -12}deg)`, boxShadow: '0 0 30px 10px rgba(255,240,180,.9)', offset: 0.85 },
      { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: 0 },
    ], { duration: ms, easing: 'cubic-bezier(.6,0,.9,.6)' }).finished.then(() => {
      d.remove()
      if (!hit) { hit = true; onHit() }
      x.style.visibility = ''
      x.animate([
        { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 },
        { transform: 'translate(0,0) scale(1.1)', opacity: 1, offset: 0.7 },
        { transform: 'none' },
      ], { duration: 520, delay: 140, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'backwards' })
    }, () => { d.remove(); x.style.visibility = ''; if (!hit) { hit = true; onHit() } })
  }
}
