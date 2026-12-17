// Animation de consommation d'un objet (v0.35, « O1 Absorption », VALIDÉE par Léo le 2026-12-17), la même pour tous :
// l'objet quitte son bouton, grossit au centre de l'écran dans un halo, puis éclate en pixels qui filent vers ce qu'il
// change (cœurs, question, bouton). Environ 1 s, sans bloquer l'exercice. « Réduire les animations » : rien ne bouge.
import type { ObjetId } from '../../engine/objets'
import { objetIcon } from '../coeurs/store'
import { audioContext } from '../sfx'
import { db, DEFAULT_SETTINGS } from '../../db/db'

const still = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches

async function gulp() {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const c = audioContext()
  if (!s.sounds || !c) return
  const t = c.currentTime + 0.01
  const tone = (m: number, at: number, d: number, v: number, type: OscillatorType) => {
    const o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); o.connect(g); g.connect(c.destination)
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + d)
    o.start(at); o.stop(at + d + 0.05)
  }
  ;[72, 76, 79, 84].forEach((m, i) => tone(m, t + i * 0.06, 0.22, 0.09, 'square'))
  tone(96, t + 0.3, 0.4, 0.07, 'sine')
}

/**
 * Joue l'absorption de l'objet `k`, de l'élément `from` (son bouton) vers la cible `to` (élément ou sélecteur CSS ;
 * absente ou introuvable = retour au bouton). `src` : icône à faire voler (skin de fête porté, v0.37). Ne lève jamais d'erreur : l'effet de l'objet ne dépend pas de l'animation.
 */
export async function absorb(k: ObjetId, from: Element | null | undefined, to?: Element | string | null, src?: string): Promise<void> {
  try {
    void gulp()
    if (still() || !from) return
    const target = (typeof to === 'string' ? document.querySelector(to) : to) ?? from
    const fr = from.getBoundingClientRect()
    const ov = document.createElement('div')
    ov.setAttribute('aria-hidden', 'true')
    ov.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden'
    document.body.appendChild(ov)
    const S = 34
    const cx = innerWidth / 2, cy = innerHeight * 0.42
    const halo = document.createElement('div')
    halo.style.cssText = `position:absolute;left:${cx - 80}px;top:${cy - 80}px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(255,226,150,.55),rgba(233,184,114,.15) 55%,transparent 70%)`
    const ic = document.createElement('img')
    ic.src = src ?? objetIcon(k)
    ic.style.cssText = `position:absolute;left:${fr.left + fr.width / 2 - S / 2}px;top:${fr.top + fr.height / 2 - S / 2}px;width:${S}px;height:${S}px;image-rendering:pixelated`
    ov.append(halo, ic)
    const dx = cx - (fr.left + fr.width / 2), dy = cy - (fr.top + fr.height / 2)
    halo.animate([{ transform: 'scale(0) rotate(0)', opacity: 0 }, { transform: 'scale(1) rotate(90deg)', opacity: 1 }], { duration: 380, fill: 'forwards' })
    await ic.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(3)` }], { duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' }).finished
    await ic.animate([{ transform: `translate(${dx}px,${dy}px) scale(3)` }, { transform: `translate(${dx}px,${dy}px) scale(3.4)` }, { transform: `translate(${dx}px,${dy}px) scale(3)` }], { duration: 200, fill: 'forwards' }).finished
    ic.remove()
    halo.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 300, fill: 'forwards' })
    const tr = target.getBoundingClientRect()
    const tx = tr.left + tr.width / 2, ty = tr.top + tr.height / 2
    const cols = ['#ffd23f', '#e9b872', '#fff', '#ef6a5c']
    const flights: Promise<unknown>[] = []
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('i')
      p.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:7px;height:7px;background:${cols[i % 4]}`
      ov.appendChild(p)
      const a = (Math.PI * 2 * i) / 16
      flights.push(p.animate([
        { transform: 'translate(0,0)' },
        { transform: `translate(${Math.cos(a) * 60}px,${Math.sin(a) * 60}px)`, offset: 0.35 },
        { transform: `translate(${tx - cx}px,${ty - cy}px) scale(.5)` },
      ], { duration: 600 + i * 12, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'forwards' }).finished)
    }
    await Promise.race(flights)
    target.animate([{ transform: 'none' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 320 })
    await Promise.all(flights)
    ov.remove()
  } catch {
    // Animation impossible : l'objet a déjà fait son effet.
  }
}
