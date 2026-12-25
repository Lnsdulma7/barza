// Papiers pliés projetés : une trajectoire calculée d'avance, puis la chute.
import type { Partition } from './partition'

interface Tir {
  angle?: number
  ouverture?: number
  vitesse?: number
  gravite?: number
  duree?: number
  largeur?: number
}

const FORMES = ['0 0,100% 30%,40% 100%', '0 20%,100% 0,70% 100%', '50% 0,100% 50%,50% 100%,0 50%']

/** Hasard à graine fixe : la même scène retombe toujours pareil. */
export function hasard(graine = 11): () => number {
  let h = graine
  return () => (h = (h * 16807) % 2147483647) / 2147483647
}

export function papiers(
  p: Partition, alea: () => number, x: number, y: number, n: number, couleurs: string[], debut: number,
  { angle = -90, ouverture = 180, vitesse = 420, gravite = 760, duree = 1700, largeur = 13 }: Tir = {},
): void {
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i')
    e.className = 'papier'
    e.setAttribute('aria-hidden', 'true')
    const l = largeur * (0.6 + alea() * 0.8)
    e.style.cssText = `left:${x}px;top:${y}px;width:${l}px;height:${l * (0.7 + alea() * 0.5)}px;background:${couleurs[i % couleurs.length]};clip-path:polygon(${FORMES[i % 3]})`
    p.ajouter(e)
    const a = ((angle + (alea() - 0.5) * ouverture) * Math.PI) / 180
    const s = vitesse * (0.45 + alea() * 0.75)
    const tourne = (alea() - 0.5) * 1400
    const dur = duree * (0.75 + alea() * 0.5)
    const etapes: Keyframe[] = []
    for (let j = 0; j <= 12; j++) {
      const u = ((j / 12) * dur) / 1000
      const frein = (1 - Math.exp(-1.6 * u)) / 1.6
      etapes.push({
        transform: `translate(${Math.cos(a) * s * frein}px,${Math.sin(a) * s * frein + ((gravite * u * u) / 2) * 0.55}px) rotate(${tourne * u}deg) scaleY(${Math.cos(u * 9 + i).toFixed(2)})`,
        opacity: j > 9 ? (12 - j) / 3 : 1,
      })
    }
    p.an(e, [{ opacity: 0 }, { opacity: 0 }], 0, Math.max(1, debut), 'linear')
    p.an(e, etapes, debut, dur, 'linear', { fill: 'forwards' })
  }
}
