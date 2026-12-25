// Gestes communs à la montée et à la descente : battre des ailes, planer, faire arriver le bas de page.
import { RESSORT, type Partition } from './partition'

export function battre(p: Partition, cible: string, debut: number, fois = 2, amplitude = 17, duree = 230): void {
  for (const g of p.$$(`${cible} .ai`)) {
    const sens = Number(g.dataset.d)
    const etapes: Keyframe[] = [{ transform: 'rotate(0)' }]
    for (let i = 0; i < fois; i++) etapes.push({ transform: `rotate(${sens * -amplitude}deg)` }, { transform: `rotate(${sens * amplitude * 0.8}deg)` })
    etapes.push({ transform: 'rotate(0)' })
    p.an(g, etapes, debut, duree * fois * 1.3, 'ease-in-out', { fill: 'none' })
  }
}

export function planer(p: Partition, cible: string, debut: number): void {
  for (const g of p.$$(`${cible} .ai`)) {
    p.an(g, [{ transform: 'rotate(0)' }, { transform: `rotate(${Number(g.dataset.d) * -5}deg)` }], debut, 1500, 'ease-in-out', { iterations: Infinity, direction: 'alternate', fill: 'none' })
  }
}

export function arriverPied(p: Partition, debut: number): void {
  p.$$('.pied>*').forEach((e, i) => p.an(e, [{ opacity: 0, transform: 'translateY(34px) scale(.94)' }, { opacity: 1, transform: 'none' }], debut + i * 110, 520, RESSORT))
}

/** Montre les éléments qui n'existent que pendant la scène (ancien emblème, éclair, ancien nom de ligue). */
export function montrerEphemeres(p: Partition): void {
  for (const e of p.$$('.vieux, .flash, .onde, .ancienne')) e.style.visibility = 'visible'
}
