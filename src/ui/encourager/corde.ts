// Le cordon rouge et blanc du mărțișor, torsadé : l'élastique et la corde de Barza (SVG).
import { facette, type Point } from '../film/papier'

const ROUGE = '#c8433d'
const ROUGE_SOMBRE = '#a8322f'
const CLAIR = '#f1e0c9'
const CLAIR_SOMBRE = '#dcc6a8'

/** Cordon le long d'une courbe (`k` de 0 à 1) : `tours` torsades, chacune un brin rouge puis un brin clair. */
export function cordon(courbe: (k: number) => Point, tours: number, largeur: number): string {
  const brins = tours * 2
  /** Point du bord (`cote` : -1 ou 1), décalé le long du cordon pour que les brins soient en biais. */
  const bord = (i: number, cote: number): Point => {
    const k = Math.min(1, Math.max(0, (i + cote * 0.45) / brins))
    const [x, y] = courbe(k)
    const [ax, ay] = courbe(Math.max(0, k - 0.01))
    const [bx, by] = courbe(Math.min(1, k + 0.01))
    const norme = Math.hypot(bx - ax, by - ay) || 1
    const ecart = (cote * largeur) / 2 / norme
    return [x - (by - ay) * ecart, y + (bx - ax) * ecart]
  }
  const milieu = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return Array.from({ length: brins }, (_, i) => {
    const [a, b, c, d] = [bord(i, -1), bord(i, 1), bord(i + 1, 1), bord(i + 1, -1)]
    const [debut, fin] = [milieu(a, b), milieu(d, c)]
    const rouge = i % 2 === 0
    // Deux pans par brin : l'un à la lumière, l'autre dans l'ombre.
    return facette([a, debut, fin, d], rouge ? ROUGE : CLAIR, 0.012) + facette([debut, b, c, fin], rouge ? ROUGE_SOMBRE : CLAIR_SOMBRE, 0.012)
  }).join('')
}

/** Quelques tours de cordon serrés autour de quelque chose : `large` de part et d'autre de (x, y). */
export function noeud([x, y]: Point, large: number): string {
  const tour = (dy: number) => cordon((k) => [x + (k * 2 - 1) * large, y + dy + Math.sin(k * Math.PI) * 0.05], Math.max(1, Math.round(large * 8)), 0.13)
  return tour(-0.06) + tour(0.07)
}
