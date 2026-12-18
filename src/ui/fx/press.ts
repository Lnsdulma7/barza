// Animations au toucher (v0.43) : Braise, Pli de papier, Lueur. Règles et classement dans engine/press-fx.ts.
// La lueur et le pli sont peints DANS le bouton, sous son texte (un calque éphémère en z-index -1, retiré à la fin),
// pour que le texte reste lisible ; halo, anneau, braises et facettes vont dans un calque fixe au-dessus de l'app.
// Le bouton ne reçoit sinon que des animations Web Animations éphémères (transformation, halo), annulées au relâché.
import { braiseSound, pressKind, type PressKind } from '../../engine/press-fx'
import { braiseFeedback } from '../sfx'
import { emerveilFeedback } from '../accueil/sons'

const SEL = 'button, a.btn, a.braise, [role="button"]'
let layer: HTMLDivElement | undefined

function reduced(): boolean {
  return document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
}

function ensureLayer(): HTMLDivElement {
  if (layer && layer.isConnected) return layer
  layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '9999', overflow: 'hidden' })
  document.body.appendChild(layer)
  return layer
}

function span(parent: HTMLElement, css: Partial<CSSStyleDeclaration>): HTMLSpanElement {
  const s = document.createElement('span')
  s.style.position = 'absolute'
  s.style.pointerEvents = 'none'
  Object.assign(s.style, css)
  parent.appendChild(s)
  return s
}

/** Calque rogné à l'arrondi du bouton, glissé dedans sous le texte (z-index -1 dans un contexte isolé). */
function clipBox(el: HTMLElement): HTMLSpanElement {
  if (!el.dataset.pressIso) {
    el.dataset.pressIso = el.style.isolation || '-'
    el.style.isolation = 'isolate'
    if (getComputedStyle(el).position === 'static') { el.dataset.pressPos = '1'; el.style.position = 'relative' }
  }
  const c = span(el, { inset: '0', borderRadius: 'inherit', overflow: 'hidden', zIndex: '-1' })
  c.dataset.press = '1'
  return c
}

/** Rend au bouton son style d'avant quand plus aucun calque n'y est. */
function restore(el: HTMLElement) {
  if (el.querySelector(':scope > span[data-press]')) return
  if (el.dataset.pressIso) { el.style.isolation = el.dataset.pressIso === '-' ? '' : el.dataset.pressIso; delete el.dataset.pressIso }
  if (el.dataset.pressPos) { el.style.position = ''; delete el.dataset.pressPos }
}

function dropClip(el: HTMLElement, c: Element) { c.remove(); restore(el) }

const removeAfter = (a: Animation, e: Element) => a.finished.then(() => e.remove(), () => e.remove())

function isFilled(el: HTMLElement): boolean {
  const bg = getComputedStyle(el).backgroundColor
  return !(bg === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(bg))
}

interface Press { el: HTMLElement; kind: PressKind; x: number; y: number; clip?: HTMLSpanElement; anims: Animation[]; sound: 'lecon' | 'recompense' }
let cur: Press | undefined

function down(p: Press) {
  const { el, kind, x, y } = p
  const r = el.getBoundingClientRect()
  if (kind === 'braise' || kind === 'lueur') {
    const strong = kind === 'braise'
    p.clip = clipBox(el)
    const gl = span(p.clip, {
      left: x - 5 + 'px', top: y - 5 + 'px', width: '10px', height: '10px', borderRadius: '50%',
      background: strong ? 'radial-gradient(circle,#ffe0b0 0,#ff9a4a 22%,#ff5a2a 48%,transparent 70%)' : 'radial-gradient(circle,rgba(255,150,80,.55),rgba(255,90,40,.25) 45%,transparent 70%)',
    })
    gl.animate([{ transform: 'scale(1)' }, { transform: `scale(${strong ? Math.max(34, r.width / 8) : 8})`, opacity: strong ? 0.85 : 1 }], { duration: strong ? 520 : 220, fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' })
    p.anims.push(el.animate([{ transform: 'scale(1)' }, { transform: strong ? 'scale(.95)' : 'scale(.96)' }], { duration: 120, fill: 'forwards', easing: 'ease-out' }))
    if (strong) p.anims.push(el.animate([{ boxShadow: '0 0 0 0 rgba(255,90,40,0)' }, { boxShadow: '0 0 18px 4px rgba(255,110,50,.75), 0 0 46px 10px rgba(255,60,20,.35)' }], { duration: 420, fill: 'forwards' }))
  } else {
    const rx = ((y / r.height) - 0.5) * -22, ry = ((x / r.width) - 0.5) * 14
    p.anims.push(el.animate([{ transform: 'none' }, { transform: `perspective(500px) rotateX(${rx}deg) rotateY(${ry}deg) scale(.96)` }], { duration: 110, fill: 'forwards', easing: 'ease-out' }))
    p.clip = clipBox(el)
    span(p.clip, { inset: '0', background: `linear-gradient(${x < r.width / 2 ? 112 : 248}deg,transparent 55%,${isFilled(el) ? 'rgba(0,0,0,.12)' : 'rgba(42,29,22,.08)'} 55%)` })
  }
}

function sparks(r: DOMRect) {
  const L = ensureLayer()
  const cols = ['#ffd27a', '#ff8a3c', '#ff4d2a']
  for (let i = 0; i < 12; i++) {
    const c = cols[i % 3]
    const s = span(L, { left: r.left + r.width * (0.1 + Math.random() * 0.8) + 'px', top: r.top + r.height * (0.3 + Math.random() * 0.4) + 'px', width: '7px', height: '7px', borderRadius: '50%', background: c, boxShadow: '0 0 8px ' + c })
    const dx = (Math.random() - 0.5) * 120, dy = -(40 + Math.random() * 70)
    removeAfter(s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: 0 }], { duration: 500 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.3,1)' }), s)
  }
}

function facets(el: HTMLElement, r: DOMRect) {
  const L = ensureLayer()
  const bg = getComputedStyle(el).backgroundColor
  const cols = isFilled(el) ? [`color-mix(in srgb, ${bg} 75%, #fff)`, `color-mix(in srgb, ${bg} 75%, #000)`, `color-mix(in srgb, ${bg} 30%, #fff)`] : ['#cdbfa6', getComputedStyle(el).color, '#e8574a']
  for (let i = 0; i < 10; i++) {
    const s = span(L, { left: r.left + r.width * (0.15 + Math.random() * 0.7) + 'px', top: r.top + r.height * 0.4 + 'px', width: '0', height: '0', borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: `11px solid ${cols[i % 3]}` })
    const dx = (Math.random() - 0.5) * 220, dy = -50 - Math.random() * 80
    removeAfter(s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 540 - 270}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.3,1)' }), s)
  }
}

function up(p: Press, inside: boolean) {
  const { el, kind } = p
  const r = el.getBoundingClientRect()
  p.anims.forEach((a) => a.cancel())
  const clip = p.clip
  if (clip) {
    const fade = clip.firstElementChild?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: kind === 'braise' ? 520 : 240, fill: 'forwards' })
    if (fade) fade.finished.then(() => dropClip(el, clip), () => dropClip(el, clip))
    else dropClip(el, clip)
  }
  if (!inside || kind === 'lueur') return
  if (kind === 'braise') {
    el.animate([
      { transform: 'scale(.95)', filter: 'brightness(1.5) saturate(1.3)', boxShadow: '0 0 26px 8px rgba(255,120,50,.9)' },
      { transform: 'scale(1.05)', filter: 'brightness(1.2)', boxShadow: '0 0 40px 14px rgba(255,80,30,.45)', offset: 0.35 },
      { transform: 'scale(1)', filter: 'none', boxShadow: '0 0 0 0 rgba(255,80,30,0)' },
    ], { duration: 560, easing: 'ease-out' })
    const ring = span(ensureLayer(), { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(el).borderRadius, boxShadow: '0 0 0 3px #ff7a3c, 0 0 22px 6px rgba(255,90,40,.7)' })
    removeAfter(ring.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.25,1.6)', opacity: 0 }], { duration: 520, easing: 'ease-out' }), ring)
    sparks(r)
  } else {
    el.animate([
      { transform: 'perspective(500px) rotateX(10deg) scale(.96)' },
      { transform: 'perspective(500px) rotateX(-8deg) scale(1.04)', offset: 0.4 },
      { transform: 'perspective(500px) rotateX(0) scale(1)' },
    ], { duration: 520, easing: 'ease-out' })
    const box = clipBox(el)
    const sw = span(box, { top: '0', bottom: '0', width: '40%', left: '-40%', background: `linear-gradient(112deg,transparent 0 40%,${isFilled(el) ? 'rgba(255,255,255,.6)' : 'rgba(196,64,47,.18)'} 50%,transparent 60%)` })
    const a = sw.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${r.width * 1.5}px)` }], { duration: 480, easing: 'cubic-bezier(.3,0,.2,1)' })
    a.finished.then(() => dropClip(el, box), () => dropClip(el, box))
    facets(el, r)
  }
}

function targetOf(e: Event): { el: HTMLElement; kind: PressKind; sound: 'lecon' | 'recompense' } | undefined {
  const el = (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null
  if (!el) return
  const t = { classes: [...el.classList], tag: el.tagName.toLowerCase(), disabled: (el as HTMLButtonElement).disabled === true || el.getAttribute('aria-disabled') === 'true', fx: el.dataset.fx ?? null }
  const kind = pressKind(t)
  return kind ? { el, kind, sound: braiseSound(t) } : undefined
}

/** Branche les animations au toucher sur toute l'app ; renvoie la fonction qui les débranche. */
export function installPress(): () => void {
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    const t = targetOf(e)
    if (!t) return
    if (cur) up(cur, false)
    const r = t.el.getBoundingClientRect()
    cur = { ...t, x: e.clientX - r.left, y: e.clientY - r.top, anims: [] }
    if (!reduced()) down(cur)
  }
  const onUp = (e: PointerEvent) => {
    const p = cur
    if (!p) return
    cur = undefined
    const r = p.el.getBoundingClientRect()
    const inside = e.type === 'pointerup' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    if (inside && p.kind === 'braise') void (p.el.dataset.snd === 'emerveil' ? emerveilFeedback() : braiseFeedback(p.sound))
    if (reduced()) { p.anims.forEach((a) => a.cancel()); if (p.clip) dropClip(p.el, p.clip); return }
    up(p, inside)
  }
  // Clavier : Entrée ou Espace sur un bouton Braise joue aussi son son (pas d'animation, on ne sait pas où est le doigt).
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const t = targetOf(e)
    if (t?.kind === 'braise') void (t.el.dataset.snd === 'emerveil' ? emerveilFeedback() : braiseFeedback(t.sound))
  }
  addEventListener('pointerdown', onDown, true)
  addEventListener('pointerup', onUp, true)
  addEventListener('pointercancel', onUp, true)
  addEventListener('keydown', onKey, true)
  return () => {
    removeEventListener('pointerdown', onDown, true)
    removeEventListener('pointerup', onUp, true)
    removeEventListener('pointercancel', onUp, true)
    removeEventListener('keydown', onKey, true)
    layer?.remove()
    layer = undefined
  }
}
