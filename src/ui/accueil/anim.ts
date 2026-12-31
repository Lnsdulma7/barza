// Animations de l'accueil (v0.45, planche « Accueil animé » validée par Léo le 2026-12-18) :
// - « Bună ziua, Léo » : les lettres se soulèvent une à une de gauche à droite (sans vague dessous), puis « Léo » saute et passe au rouge clair
//   avec des pastilles de lumière rouges et orangées ;
// - le bouton du jour (Vocabulaire, puis Apprendre et Quiz la première fois de la journée où chacun devient le bouton du jour) :
//   grosse animation, avec le son « Émerveillement » ;
// - session finie : les lettres de « Session du jour » se soulèvent, « terminée » devient doré et scintille, Barza claque du bec.
// Rejouées à chaque lancement de l'app (une fois par lancement, pas une fois par jour). Rien de tout cela si « Réduire les animations » est actif.
import { reducedMotion } from '../fx/confetti'
import { jouer } from './sons'
import { cri } from '../sfx'

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const reduced = () => reducedMotion()

// Mémoire du lancement en cours (variable de module : remise à zéro à chaque lancement de l'app, pas une fois par jour).
const vus = new Set<string>()
/** Une seule fois par lancement de l'app pour une clé donnée. Renvoie vrai si c'est la première fois (et le note). */
export function premiereFois(key: string): boolean {
  if (vus.has(key)) return false
  vus.add(key)
  return true
}
export function dejaVu(key: string): boolean { return vus.has(key) }

const overlay = () => !!document.querySelector('[aria-modal="true"], .ouv, .arrivee')

/** Attend que les pages plein écran (arrivée, fête, célébration, coffre…) soient fermées. */
export async function apresPages(): Promise<void> {
  for (let i = 0; i < 60 && overlay(); i++) await wait(400)
  await wait(300)
}

/** Attend que l'élément soit bien à l'écran (au moins 60 %). */
export function quandVisible(el: Element): Promise<void> {
  return new Promise((resolve) => {
    if (typeof IntersectionObserver === 'undefined') return resolve()
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); resolve() } }, { threshold: 0.6 })
    io.observe(el)
  })
}

const lettres = (host: Element) => [...host.querySelectorAll<HTMLElement>('.lt')]

/** Les lettres se soulèvent une à une, de gauche à droite. */
export async function souleve(host: Element, step = 62, lift = 16): Promise<void> {
  const ls = lettres(host)
  if (reduced() || !ls.length) return
  ls.forEach((l, i) => l.animate([
    { transform: 'translateY(0) scale(1)' },
    { transform: `translateY(${-lift}px) scale(1.1,1.2) rotate(-4deg)`, offset: 0.35 },
    { transform: 'translateY(3px) scale(1.06,.9)', offset: 0.68 },
    { transform: 'translateY(0) scale(1)' },
  ], { duration: 560, delay: 80 + i * step, easing: 'cubic-bezier(.3,.7,.4,1)' }))
  await wait(ls.length * step + 300)
}

// Calque fixe des effets (pastilles, éclats, balayage), retiré dès qu'il est vide.
let layer: HTMLDivElement | undefined
function calque(): HTMLDivElement {
  if (layer?.isConnected) return layer
  layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '9998', overflow: 'hidden' })
  document.body.appendChild(layer)
  return layer
}
// Effets en cours du bouton du jour : coupés net au défilement, à un appui ou à un changement de page, pour qu'aucune lueur
// (posée à une place fixe de l'écran) ne reste derrière quand le bouton, lui, a bougé.
const enCours = new Set<Animation>()
let boites: HTMLElement[] = []
let ecoute: AbortController | undefined

/** Coupe sur-le-champ tous les effets du bouton du jour (lueurs, balayage, anneau, éclats). */
export function couperEffets(): void {
  ecoute?.abort()
  ecoute = undefined
  for (const a of enCours) a.cancel()
  enCours.clear()
  for (const b of boites) b.remove()
  boites = []
  if (layer && !layer.childElementCount) { layer.remove(); layer = undefined }
}

function surveiller(): void {
  ecoute?.abort()
  ecoute = new AbortController()
  const o = { capture: true, passive: true, signal: ecoute.signal } as const
  for (const ev of ['scroll', 'wheel', 'touchmove', 'pointerdown', 'hashchange', 'popstate'] as const) window.addEventListener(ev, couperEffets, o)
}

function suivre(a: Animation): Animation {
  enCours.add(a)
  const off = () => { enCours.delete(a) }
  a.finished.then(off, off)
  return a
}

function puce(css: Partial<CSSStyleDeclaration>, k: Keyframe[], o: KeyframeAnimationOptions, parent: HTMLElement = calque()) {
  const e = document.createElement('span')
  Object.assign(e.style, { position: 'absolute', pointerEvents: 'none', ...css })
  parent.appendChild(e)
  const a = suivre(e.animate(k, o))
  const off = () => { e.remove(); if (layer && !layer.childElementCount) { layer.remove(); layer = undefined } }
  a.finished.then(off, off)
}

function pastilles(cx: number, cy: number, n = 18) {
  const C = ['#ff4b3a', '#ff7a3c', '#ffa64d', '#ff5f6d', '#ffc06a']
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.random() * 0.3, r = 26 + Math.random() * 46, sz = 5 + Math.random() * 6, c = C[i % C.length]
    puce({ left: cx - sz / 2 + 'px', top: cy - sz / 2 + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: c, boxShadow: `0 0 10px 2px ${c}` }, [
      { transform: 'translate(0,0) scale(.2)', opacity: 0 },
      { transform: `translate(${Math.cos(a) * r * 0.7}px,${Math.sin(a) * r * 0.7}px) scale(1.2)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.4)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' })
  }
}

/** « Bună ziua, Léo » : lettres soulevées, puis « Léo » saute et passe au rouge clair avec des pastilles de lumière. */
export async function salut(h1: HTMLElement): Promise<void> {
  const w1 = h1.querySelector('.w1'), nm = h1.querySelector<HTMLElement>('.name')
  if (!w1) return
  void jouer('titre')
  await souleve(w1)
  // Sans prénom (aucun compte sur l'appareil) : la vague du titre se joue quand même, sans le saut de « Léo ».
  if (!nm) return
  nm.classList.add('red')
  void jouer('nom', [10])
  if (reduced()) return
  lettres(nm).forEach((l, i) => l.animate([
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(-12px) scale(1.45)', offset: 0.4 },
    { transform: 'translateY(2px) scale(.92)', offset: 0.7 },
    { transform: 'scale(1)' },
  ], { duration: 620, delay: i * 80, easing: 'cubic-bezier(.3,.8,.3,1)' }))
  const r = nm.getBoundingClientRect()
  setTimeout(() => pastilles(r.left + r.width / 2, r.top + r.height / 2), 180)
  await wait(900)
}

export function eclats(r: DOMRect, n: number, colors: string[], spread: number) {
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length]
    const dx = (Math.random() - 0.5) * spread, dy = -(30 + Math.random() * 70) * (Math.random() < 0.3 ? -1 : 1)
    puce({ left: r.left + r.width * (0.08 + Math.random() * 0.84) + 'px', top: r.top + r.height * (0.25 + Math.random() * 0.5) + 'px', width: '7px', height: '7px', borderRadius: '50%', background: c, boxShadow: '0 0 8px ' + c }, [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: 0 },
    ], { duration: 500 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' })
  }
}

/**
 * Animation du bouton du jour, version « entre deux » (demande de Léo, 2026-12-31) : un rebond léger, un halo doux, un reflet qui glisse,
 * quelques braises discrètes, la flèche qui pousse, une seule respiration. Le son « Émerveillement » est joué dans tous les cas.
 */
export async function grosCta(cta: HTMLElement): Promise<void> {
  void jouer('ctaIn', [12, 40, 12])
  if (reduced()) return
  surveiller()
  const arr = cta.querySelector('svg:last-child')
  const r = cta.getBoundingClientRect(), rad = getComputedStyle(cta).borderRadius
  suivre(cta.animate([
    { transform: 'scale(.95) translateY(5px)', opacity: 0.6 },
    { transform: 'scale(1.035) translateY(-2px)', opacity: 1, offset: 0.4 },
    { transform: 'scale(.99)', offset: 0.7 },
    { transform: 'scale(1)' },
  ], { duration: 750, easing: 'cubic-bezier(.3,.8,.3,1)' }))
  suivre(cta.animate([
    { boxShadow: '0 0 0 0 rgba(255,100,40,0)' },
    { boxShadow: '0 0 16px 4px rgba(255,110,50,.5)', offset: 0.35 },
    { boxShadow: '0 0 0 0 rgba(255,100,40,0)' },
  ], { duration: 1300, delay: 150 }))
  // reflet qui glisse, découpé aux coins du bouton
  const box = document.createElement('div')
  Object.assign(box.style, { position: 'absolute', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: rad, overflow: 'hidden' })
  calque().appendChild(box)
  boites.push(box)
  puce({ top: '-20%', bottom: '-20%', width: '34%', left: '0', background: 'linear-gradient(100deg,transparent,rgba(255,240,200,.4),transparent)' }, [
    { transform: 'translateX(-140%) skewX(-18deg)' }, { transform: 'translateX(340%) skewX(-18deg)' },
  ], { duration: 900, delay: 350, easing: 'cubic-bezier(.5,0,.3,1)' }, box)
  setTimeout(() => { box.remove(); boites = boites.filter((b) => b !== box) }, 1400)
  // vague : l'anneau qui s'élargit autour du bouton (rendue plus douce qu'avant)
  puce({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: rad, boxShadow: '0 0 0 2px #ff7a3c, 0 0 16px 4px rgba(255,90,40,.55)' }, [
    { transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(1.08,1.35)', opacity: 0 },
  ], { duration: 700, delay: 300, fill: 'backwards' })
  // quelques braises qui montent du bouton
  setTimeout(() => { if (ecoute) eclats(cta.getBoundingClientRect(), 7, ['#ffd27a', '#ff8a3c', '#ff6a2a'], 90) }, 320)
  if (arr) suivre(arr.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 420, delay: 900, iterations: 2, easing: 'ease-in-out' }))
  suivre(cta.animate([
    { boxShadow: '0 0 0 0 rgba(255,100,40,0)' },
    { boxShadow: '0 0 12px 3px rgba(255,110,50,.35)', offset: 0.45 },
    { boxShadow: '0 0 0 0 rgba(255,100,40,0)' },
  ], { duration: 1300, delay: 2600, easing: 'ease-in-out' }))
}

/** Session finie : cloches et cri de Barza, lettres soulevées, « terminée » en or qui jaillit lettre par lettre. */
export async function termine(label: HTMLElement): Promise<void> {
  const l1 = label.querySelector('.fl1'), term = label.querySelector<HTMLElement>('.term')
  void jouer('termine', [20, 60, 20, 60, 40])
  setTimeout(() => void cri(), 650)
  if (l1) await souleve(l1, 55, 13)
  if (!term || reduced()) return
  lettres(term).forEach((l, i) => l.animate([
    { transform: 'translateY(8px) scale(.6)', opacity: 0 },
    { transform: 'translateY(-6px) scale(1.2)', opacity: 1, offset: 0.55 },
    { transform: 'none', opacity: 1 },
  ], { duration: 480, delay: i * 55, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' }))
}
