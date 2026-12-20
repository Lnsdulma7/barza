// Apparitions animées de l'accueil (v0.35, VALIDÉES par Léo le 2026-12-17, planche « Mini duel, jeu bonus et objets »).
// Mini duel : Irruption, Face-à-face, Sortie de l'ombre, une par jour à tour de rôle ; la grande apparition ne passe
// qu'une fois par jour, ensuite la carte se secoue brièvement. Jeu bonus : Étoile filante ou Paquet-cadeau, un jour sur deux.
// Web Animations + éléments posés en position fixe au-dessus de l'accueil. « Réduire les animations » : simple fondu.
import type { BonusApparition, DuelApparition } from '../../engine/duel'
import { audioContext, haptic } from '../sfx'
import { db, DEFAULT_SETTINGS } from '../../db/db'
import { ouvertureFinie } from '../splash/fin'
import { startBossMusic, stopBossMusic } from '../bossMusic'

const still = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const ease = 'cubic-bezier(.2, .8, .3, 1)'
function anim(el: Element, kf: Keyframe[], o: KeyframeAnimationOptions): Promise<unknown> {
  return el.animate(kf, { fill: 'forwards', easing: ease, ...o }).finished.catch(() => undefined)
}
function layer(): HTMLDivElement {
  const d = document.createElement('div')
  d.setAttribute('aria-hidden', 'true')
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden'
  document.body.appendChild(d)
  return d
}
function burst(ov: HTMLElement, x: number, y: number, n: number, cols: string[], dist = 60, size = 8, dur = 550) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i')
    p.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${cols[i % cols.length]}`
    ov.appendChild(p)
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.3
    const d = dist * (0.6 + Math.random() * 0.5)
    void anim(p, [{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.4)`, opacity: 0 }], { duration: dur })
  }
}

/** Sons des apparitions (Web Audio, aucun fichier) : impact, accord de défi, scintillement. Suit l'interrupteur « Sons ». */
export async function apparitionSound(kind: 'boom' | 'sting' | 'sparkle') {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const c = audioContext()
  if (!s.sounds || !c) return
  const t = c.currentTime + 0.01
  const tone = (f: number, at: number, d: number, v: number, type: OscillatorType = 'triangle') => {
    const o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(c.destination)
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + d)
    o.start(at); o.stop(at + d + 0.05)
  }
  const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
  if (kind === 'boom') {
    const o = c.createOscillator(), g = c.createGain()
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.25)
    o.connect(g); g.connect(c.destination)
    g.gain.setValueAtTime(0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
    o.start(t); o.stop(t + 0.4)
  } else if (kind === 'sting') {
    ;[62, 63, 66, 69].forEach((m, i) => tone(hz(m), t + i * 0.07, 0.5, 0.12, 'sawtooth'))
    tone(hz(50), t, 0.8, 0.25)
  } else {
    ;[84, 88, 91, 96, 100].forEach((m, i) => tone(hz(m), t + i * 0.05, 0.3, 0.08, 'sine'))
  }
}

async function bringIntoView(el: HTMLElement) {
  await ouvertureFinie()
  const r = el.getBoundingClientRect()
  if (r.top > 70 && r.bottom < innerHeight - 90) return
  el.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' })
  await wait(still() ? 50 : 500)
}

function hide(...els: HTMLElement[]) { for (const e of els) e.style.opacity = '0' }
function show(...els: HTMLElement[]) { for (const e of els) e.style.opacity = '' }

/** Petite secousse de la carte du duel (retour sur l'accueil après la grande apparition du jour). */
export async function shakeCard(card: HTMLElement) {
  if (still()) return
  await wait(500)
  await anim(card, [{ transform: 'none' }, { transform: 'translateX(-6px) rotate(-1deg)' }, { transform: 'translateX(6px) rotate(1deg)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 450, fill: 'none' })
}

/** Grande apparition du mini duel. `boss` : sprite du boss dans la carte ; `sprites` : boss et Barza pour le face-à-face. */
export async function playDuel(kind: DuelApparition, els: { card: HTMLElement; dot: HTMLElement; boss: HTMLElement; title: HTMLElement }, sprites: { boss: string; barza: string; name: string }, sound: (s: 'boom' | 'sting') => void) {
  const { card, dot, boss } = els
  hide(card, dot)
  await bringIntoView(card)
  if (still()) {
    show(dot)
    await anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
    show(card)
    return
  }
  const ov = layer()
  // Musique du mini boss (« Hora espiègle », validée) dès l'apparition ; elle s'efface à la fin de l'animation.
  void startBossMusic('apprendre')
  try {
    if (kind === 'irruption') {
      const br = boss.getBoundingClientRect()
      const f = document.createElement('img')
      f.src = sprites.boss
      f.style.cssText = `position:absolute;left:${br.left}px;top:${br.top}px;width:${br.width}px;height:${br.height}px;image-rendering:pixelated`
      ov.appendChild(f)
      boss.style.opacity = '0'
      sound('sting')
      await anim(f, [{ transform: 'translateY(-110vh) scale(2.4) rotate(-12deg)' }, { transform: 'translateY(-40px) scale(2.2) rotate(4deg)', offset: 0.7 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.55,0,.9,.4)' })
      sound('boom')
      void haptic('touche')
      const home = document.querySelector('.home') as HTMLElement | null
      if (home) void anim(home, [{ transform: 'none' }, { transform: 'translate(-7px,3px)' }, { transform: 'translate(6px,-4px)' }, { transform: 'translate(-4px,2px)' }, { transform: 'translate(2px,-1px)' }, { transform: 'none' }], { duration: 450, fill: 'none' })
      burst(ov, br.left + br.width / 2, br.bottom, 12, ['#cdb89c', '#8d7b66', '#f6eee4'], 60, 9, 500)
      show(dot)
      void anim(dot, [{ transform: 'scale(0)' }, { transform: 'scale(1.4)' }, { transform: 'none' }], { duration: 400, fill: 'none' })
      card.style.opacity = '1'
      await anim(card, [{ transform: 'scaleY(.2) translateY(20px)', transformOrigin: 'bottom', opacity: 0 }, { transform: 'scaleY(1.08)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 380, fill: 'none' })
      boss.style.opacity = ''
    } else if (kind === 'face') {
      const bg = document.createElement('div')
      bg.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,.78)'
      const band = (top: string, grad: string, img: string, name: string, right: boolean) => {
        const b = document.createElement('div')
        b.style.cssText = `position:absolute;left:-10%;width:120%;top:${top};height:190px;display:flex;align-items:center;gap:16px;padding:0 13%;transform:skewY(-8deg);background:${grad};${right ? 'justify-content:flex-end;' : ''}color:#fff;font-weight:800;font-size:26px`
        const im = `<img src="${img}" alt="" style="width:140px;image-rendering:pixelated">`
        const label = document.createElement('span')
        label.textContent = name
        b.innerHTML = im
        if (right) b.prepend(label)
        else b.append(label)
        return b
      }
      const b1 = band('22%', 'linear-gradient(90deg,#c4402f,#7a2318)', sprites.barza, 'Barza', false)
      const b2 = band('54%', 'linear-gradient(90deg,#1d0b10,#3a1420)', sprites.boss, sprites.name, true)
      const vs = document.createElement('div')
      vs.textContent = 'VS'
      vs.style.cssText = 'position:absolute;left:50%;top:50%;font-weight:800;font-size:84px;line-height:1;color:#fff;-webkit-text-stroke:4px #000;text-shadow:0 0 30px #d63456;transform:translate(-50%,-50%);opacity:0'
      ov.append(bg, b1, b2, vs)
      void anim(bg, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 })
      sound('sting')
      void anim(b1, [{ transform: 'skewY(-8deg) translateX(-110%)' }, { transform: 'skewY(-8deg)' }], { duration: 330 })
      await anim(b2, [{ transform: 'skewY(-8deg) translateX(110%)' }, { transform: 'skewY(-8deg)' }], { duration: 330, delay: 120 })
      sound('boom')
      void haptic('touche')
      await anim(vs, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3) rotate(-20deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' })
      await wait(800)
      void anim(b1, [{ transform: 'skewY(-8deg)' }, { transform: 'skewY(-8deg) translateX(-110%)' }], { duration: 260 })
      void anim(b2, [{ transform: 'skewY(-8deg)' }, { transform: 'skewY(-8deg) translateX(110%)' }], { duration: 260 })
      void anim(vs, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' }], { duration: 260 })
      await anim(bg, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 })
      show(dot)
      card.style.opacity = '1'
      await anim(card, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 380, fill: 'none' })
    } else {
      show(dot)
      card.style.opacity = '1'
      boss.style.filter = 'brightness(0)'
      card.style.filter = 'saturate(0) brightness(.55)'
      const t = els.title.textContent
      els.title.textContent = 'Qui ose ?'
      const br = boss.getBoundingClientRect()
      const eyes = document.createElement('div')
      eyes.style.cssText = `position:absolute;left:${br.left + br.width * 0.33}px;top:${br.top + br.height * 0.3}px;display:flex;gap:9px`
      eyes.innerHTML = '<i style="width:7px;height:7px;background:#ff3b3b;box-shadow:0 0 10px #ff3b3b"></i><i style="width:7px;height:7px;background:#ff3b3b;box-shadow:0 0 10px #ff3b3b"></i>'
      ov.appendChild(eyes)
      await anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'none' })
      void anim(eyes, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 700 })
      await wait(900)
      const fl = document.createElement('div')
      fl.style.cssText = 'position:absolute;inset:0;background:#fff'
      ov.appendChild(fl)
      sound('sting')
      void anim(fl, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 420 })
      eyes.remove()
      boss.style.filter = ''
      card.style.filter = ''
      els.title.textContent = t
      burst(ov, br.left + br.width / 2, br.top + br.height / 2, 14, ['#9a8f86', '#d6cfc8', '#5b524b'], 70, 12, 700)
      await anim(boss, [{ transform: 'scale(.3)' }, { transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'none' })
    }
    await wait(450)
  } finally {
    stopBossMusic(0.9)
    ov.remove()
    show(card, dot)
  }
}

/** Le jeu bonus se débloque : Étoile filante (depuis la 3e étape) ou Paquet-cadeau. */
export async function playBonus(kind: BonusApparition, els: { card: HTMLElement; dot: HTMLElement; from?: HTMLElement | null; ally?: HTMLElement | null }, sound: (s: 'sparkle' | 'boom') => void) {
  const { card, dot, ally } = els
  hide(card, dot)
  await bringIntoView(card)
  if (still()) {
    show(dot)
    await anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
    show(card)
    return
  }
  const ov = layer()
  const cr = card.getBoundingClientRect()
  const dr = dot.getBoundingClientRect()
  try {
    if (kind === 'etoile') {
      const fr = (els.from ?? dot).getBoundingClientRect()
      const s = document.createElement('div')
      s.textContent = '★'
      s.style.cssText = `position:absolute;left:${fr.left + 4}px;top:${fr.top}px;font-size:22px;color:#E3CCF7;text-shadow:0 0 12px #B48CE6`
      ov.appendChild(s)
      const trail = setInterval(() => {
        const r = s.getBoundingClientRect()
        const t = document.createElement('i')
        t.style.cssText = `position:absolute;left:${r.left + 8}px;top:${r.top + 10}px;width:7px;height:7px;background:#B48CE6`
        ov.appendChild(t)
        void anim(t, [{ opacity: 0.9 }, { opacity: 0, transform: 'scale(.2)' }], { duration: 400 })
      }, 55)
      sound('sparkle')
      await anim(s, [{ transform: 'none' }, { transform: `translateY(${dr.top - fr.top}px) rotate(360deg)` }], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)' })
      clearInterval(trail)
      s.remove()
      burst(ov, dr.left + dr.width / 2, dr.top + dr.height / 2, 12, ['#B48CE6', '#E3CCF7', '#fff'], 55, 7, 500)
      show(dot)
      void anim(dot, [{ transform: 'scale(0)' }, { transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 380, fill: 'none' })
      card.style.opacity = '1'
      await anim(card, [{ transform: 'scaleX(0)', transformOrigin: 'left center', opacity: 0.5 }, { transform: 'scaleX(1.04)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 420, fill: 'none' })
      if (ally) void anim(ally, [{ transform: 'none' }, { transform: 'translateY(-12px)' }, { transform: 'none' }], { duration: 300, fill: 'none' })
    } else {
      const g = document.createElement('div')
      g.style.cssText = `position:absolute;left:${cr.left + cr.width / 2 - 34}px;top:${cr.top + cr.height / 2 - 34}px;width:68px;height:68px`
      g.innerHTML = '<div class="lid" style="position:absolute;left:-4px;top:0;width:76px;height:18px;background:#7A58A0;border:3px solid #24160f;box-sizing:border-box"></div>'
        + '<div style="position:absolute;left:0;top:16px;width:68px;height:52px;background:#5B3F80;border:3px solid #24160f;border-top:0;box-sizing:border-box"></div>'
        + '<div style="position:absolute;left:28px;top:0;width:12px;height:68px;background:#e9b872"></div>'
        + '<div class="bow" style="position:absolute;left:18px;top:-14px;width:32px;height:16px;background:radial-gradient(circle at 25% 50%,#e9b872 40%,transparent 42%),radial-gradient(circle at 75% 50%,#e9b872 40%,transparent 42%)"></div>'
      ov.appendChild(g)
      await anim(g, [{ transform: 'translateY(-110vh)' }, { transform: 'scaleY(.8) scaleX(1.15)', offset: 0.85 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.55,0,.9,.5)' })
      sound('boom')
      for (let k = 0; k < 2; k++) {
        await anim(g, [{ transform: 'none' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], { duration: 280, fill: 'none' })
        await wait(110)
      }
      const lid = g.querySelector('.lid')!
      const bow = g.querySelector('.bow')!
      void anim(lid, [{ transform: 'none' }, { transform: 'translate(30px,-120px) rotate(40deg)', opacity: 0 }], { duration: 500 })
      void anim(bow, [{ transform: 'none' }, { transform: 'translate(-30px,-130px) rotate(-60deg)', opacity: 0 }], { duration: 500 })
      burst(ov, cr.left + cr.width / 2, cr.top + cr.height / 2, 16, ['#B48CE6', '#E3CCF7', '#e9b872', '#fff'], 90, 8, 650)
      sound('sparkle')
      await anim(g, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.4)' }], { duration: 220 })
      show(dot)
      card.style.opacity = '1'
      await anim(card, [{ transform: 'scale(.3)' }, { transform: 'scale(1.07)', offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'none' })
      if (ally) for (let k = 0; k < 2; k++) await anim(ally, [{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }], { duration: 260, fill: 'none' })
    }
    await wait(300)
  } finally {
    ov.remove()
    show(card, dot)
  }
}
