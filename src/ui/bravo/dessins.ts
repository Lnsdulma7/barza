// Dessins autour de Barza qui vole (SVG, repère : unités du modèle, sa place finale à l'origine) : traits d'air pendant la montée,
// ruban d'air qui s'enroule autour de lui pendant son tour, petites étoiles de papier quand il nous fait face.
import { ligne, facette, type Point } from '../film/papier'
import { borne, doux, pop } from '../film/temps'
import { placeA, type Deroule } from './deroule'

const TRAIT = 0.012

/** Ruban effilé aux deux bouts, le long d'une ligne. */
function ruban(points: readonly Point[], largeur: number, couleur: string, opacite: number): string {
  if (opacite <= 0.01 || points.length < 6) return ''
  const n = points.length - 1
  // Effilé selon la longueur parcourue, pas le nombre de points : pas de bourrelet là où la ligne vire court.
  const parcouru = [0]
  for (let i = 1; i <= n; i++) parcouru.push(parcouru[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  const gauche: Point[] = []
  const droite: Point[] = []
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)]
    const [bx, by] = points[Math.min(n, i + 1)]
    const l = Math.hypot(bx - ax, by - ay) || 1
    const e = (largeur / 2) * Math.max(0, Math.sin((Math.PI * parcouru[i]) / (parcouru[n] || 1))) ** 0.7
    gauche.push([x - ((by - ay) / l) * e, y + ((bx - ax) / l) * e])
    droite.unshift([x + ((by - ay) / l) * e, y - ((bx - ax) / l) * e])
  })
  return `<path d="M${ligne([...gauche, ...droite])}z" fill="${couleur}" opacity="${opacite.toFixed(3)}"/>`
}

/** Sillage de la montée : retard sur Barza (s), écart de côté, largeur, couleur. */
const SILLAGE = [[0.02, -0.95, 0.1, '#a9b9d2'], [0.05, 0.75, 0.12, '#c3cfe1'], [0, -0.1, 0.09, '#f3c671'], [0.07, 1.35, 0.08, '#a9b9d2']] as const
function sillage(d: Deroule, t: number, demi: number, bas: number): string {
  const opacite = 1 - doux((t - d.tour + 0.02) / 0.22)
  return SILLAGE.map(([retard, ecart, largeur, couleur]) => {
    const points = Array.from({ length: 12 }, (_, i): Point => {
      const instant = Math.min(t, d.tour) - 0.1 - retard - i * 0.016
      const { x, y } = placeA(d, instant, demi, bas)
      const suivant = placeA(d, instant + 0.01, demi, bas)
      const l = Math.hypot(suivant.x - x, suivant.y - y) || 1
      return [x - ((suivant.y - y) / l) * ecart, y + ((suivant.x - x) / l) * ecart + 0.4]
    })
    return ruban(points, largeur, couleur, 0.85 * opacite)
  }).join('')
}

/** Rubans du tour : décalage d'angle, rayon, hauteur de départ, largeur, couleur. */
const TOURS = [[0, 2.15, 1.7, 0.17, '#b3c2d9'], [2.5, 1.85, 2.3, 0.12, '#f3c671'], [4.3, 2.4, 1.1, 0.1, '#c9d4e4']] as const
/** `devant` : la moitié du ruban qui passe entre Barza et nous ; l'autre est dessinée derrière lui. */
function tourbillon(d: Deroule, t: number, demi: number, bas: number, devant: boolean): string {
  const k = (t - d.tour + 0.04) / (d.face - d.tour)
  if (k <= 0 || k >= 1.1) return ''
  const centre = placeA(d, t, demi, bas)
  const opacite = doux((k - 0.12) / 0.2) * (1 - doux((k - 0.72) / 0.36))
  return TOURS.map(([decalage, rayon, depart, largeur, couleur]) => {
    const PAS = 34
    const tete = decalage + 7.6 * Math.min(k, 1.25)
    const morceaux: Point[][] = [[]]
    for (let i = 0; i <= PAS; i++) {
      const recul = (i / PAS) * 3 * borne(k * 2)
      const a = tete - recul
      const point: Point = [centre.x + Math.cos(a) * rayon, centre.y + depart - 2.3 * k + recul * 0.42 + Math.sin(a) * 0.5]
      if (Math.sin(a) > 0 === devant) morceaux.at(-1)!.push(point)
      else if (morceaux.at(-1)!.length) morceaux.push([])
    }
    return morceaux.map((m) => ruban(m, largeur, couleur, opacite * (devant ? 0.95 : 0.7))).join('')
  }).join('')
}

/** Étoiles de papier : x, y, rayon, retard. */
const ETOILES = [[-2.55, -1.5, 0.3, 0.02], [2.6, -1.75, 0.36, 0.08], [-2.95, 0.15, 0.2, 0.14], [2.95, 0.3, 0.24, 0.2], [-2.1, 1.75, 0.22, 0.26], [2.2, 1.95, 0.18, 0.3]]
function etoile(x: number, y: number, rayon: number, angle: number): string {
  if (rayon <= 0.01) return ''
  const pointe = (i: number): Point => {
    const a = (i / 8) * 2 * Math.PI - Math.PI / 2 + angle
    const r = i % 2 ? rayon * 0.32 : rayon
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  }
  return Array.from({ length: 8 }, (_, i) => facette([[x, y], pointe(i), pointe(i + 1)], i % 2 ? '#e0ac2f' : '#f6d264', TRAIT)).join('')
}
/** `fixe` : animations réduites, les étoiles ne bougent pas. */
export function etoiles(d: Deroule, t: number, fixe = false): string {
  if (fixe) return ETOILES.map(([x, y, rayon]) => etoile(x, y, rayon, 0)).join('')
  const depuis = t - d.face
  if (depuis <= 0) return ''
  return ETOILES.map(([x, y, rayon, retard], i) => {
    // Elles jaillissent de Barza, puis scintillent à leur place.
    const elan = 0.35 + 0.65 * (1 - (1 - borne((depuis - retard) / 0.35)) ** 3)
    const taille = pop((depuis - retard) / 0.3) * (1 + 0.14 * Math.sin(depuis * 4 + i * 1.7))
    return etoile(x * elan, y * elan, rayon * taille, 0.12 * Math.sin(depuis * 2.1 + i) + (1 - elan) * 3)
  }).join('')
}

export const derriere = (d: Deroule, t: number, demi: number, bas: number) => sillage(d, t, demi, bas) + tourbillon(d, t, demi, bas, false) + etoiles(d, t)
export const devant = (d: Deroule, t: number, demi: number, bas: number) => tourbillon(d, t, demi, bas, true)
