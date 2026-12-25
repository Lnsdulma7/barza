// Le nid de papier : des brindilles à deux facettes, tirées d'un hasard à graine fixe (même nid à chaque visite).
const TEINTES = ['#8a5b35', '#a87444', '#6f4527', '#c08d57', '#94653b']

export interface Brindille {
  teinte: string
  dessus: string
  dessous: string
}

export function brindilles(graine: number, n: number, y0: number, y1: number, x0: number, x1: number, courbe: number): Brindille[] {
  let h = graine
  const alea = () => (h = (h * 16807) % 2147483647) / 2147483647
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + alea() * (x1 - x0)
    const t = (x - 210) / 210
    const y = y0 + alea() * (y1 - y0) - t * t * courbe
    const longueur = 60 + alea() * 90
    const angle = (alea() - 0.5) * 0.42 - t * 0.42
    const epaisseur = 6 + alea() * 7
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const points = (liste: [number, number][]) =>
      liste.map(([u, v]) => `${(x + u * cos - v * sin).toFixed(1)},${(y + u * sin + v * cos).toFixed(1)}`).join(' ')
    return {
      teinte: TEINTES[i % TEINTES.length],
      dessus: points([[-longueur / 2, 0], [-longueur / 4, -epaisseur / 2], [longueur / 3, -epaisseur / 2], [longueur / 2, 0]]),
      dessous: points([[-longueur / 2, 0], [longueur / 2, 0], [longueur / 4, epaisseur / 2], [-longueur / 3, epaisseur / 2]]),
    }
  })
}
