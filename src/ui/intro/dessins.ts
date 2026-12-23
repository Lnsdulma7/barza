// Petits dessins en papier plié autour de Barza (SVG, repère 100 × 100) : bribes soulevées par le choc,
// traits et éclairs de douleur, « ! » de surprise, étoiles de joie.
import { borne, doux, hauteurA, pop, type Deroule } from './deroule'

type Point = readonly [number, number]

const ligne = (points: readonly Point[]) => points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')
export const facette = (points: readonly Point[], couleur: string) =>
  `<path d="M${ligne(points)}z" fill="${couleur}" stroke="${couleur}" stroke-width=".15" stroke-linejoin="round"/>`

/** Étoile de papier à 4 branches : centre, rayon, angle. */
export function etoile(x: number, y: number, rayon: number, angle: number): string {
  if (rayon <= 0.01) return ''
  const pointe = (i: number): Point => {
    const a = (i / 8) * 2 * Math.PI - Math.PI / 2 + angle
    const r = i % 2 ? rayon * 0.32 : rayon
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  }
  return Array.from({ length: 8 }, (_, i) => facette([[x, y], pointe(i), pointe(i + 1)], i % 2 ? '#e0ac2f' : '#f6d264')).join('')
}

/** x, y, rayon, retard d'apparition */
const ETOILES = [[17, 25, 4.6, 0.1], [80, 21, 5.6, 0.16], [8, 44, 3.1, 0.24], [91, 42, 3.6, 0.3], [26, 9, 3, 0.36], [71, 7, 3.3, 0.22]]
/** direction x, direction y, rayon */
const BRIBES = [[-1, -0.5, 1.9], [-0.8, -0.9, 1.4], [-0.45, -1.05, 1.7], [0.5, -1, 1.5], [0.85, -0.85, 1.9], [1.05, -0.45, 1.4], [-1.15, -0.2, 1.3], [1.2, -0.18, 1.6]]
/** angle (degrés), longueur */
const TRAITS = [[-164, 4.2], [-190, 5.2], [-216, 4.2]]

/** Derrière Barza : bribes de papier soulevées par le choc. */
export function bribes(d: Deroule, t: number): string {
  const c = t - d.choc
  if (c <= 0 || c >= 0.55) return ''
  const k = 1 - (1 - borne(c / 0.55)) ** 2.4
  const opacite = 1 - doux((c - 0.25) / 0.3)
  return BRIBES.map(([dx, dy, rayon], i) => {
    const x = 46 + dx * (16 + 17 * k)
    const y = 80 + dy * 15 * k + 9 * k * k
    const sommet = (j: number): Point => [x + Math.cos(i + k * 4 + j * 2.1) * rayon, y + Math.sin(i + k * 4 + j * 2.1) * rayon]
    return `<g opacity="${opacite}">${facette([sommet(0), sommet(1), sommet(2)], i % 2 ? '#d8cdb9' : '#c3b7a2')}</g>`
  }).join('')
}

/** Traits rouges, là où il s'est cogné. */
function traits(d: Deroule, t: number): string {
  if (t <= d.choc + 0.05 || t >= d.surprise) return ''
  const opacite = doux((t - d.choc - 0.05) / 0.08) * (1 - doux((t - d.surprise + 0.15) / 0.12))
  const battement = 1 + 0.16 * Math.sin((t - d.choc) * 18)
  const x = 22
  const y = 76 - hauteurA(d, t) * 100
  const chemins = TRAITS.map(([angle, longueur]) => {
    const a = (angle * Math.PI) / 180
    const bout = (r: number): Point => [x + Math.cos(a) * r, y + Math.sin(a) * r]
    return `<path d="M${ligne([bout(3), bout(3 + longueur * battement)])}"/>`
  })
  return `<g opacity="${opacite}" stroke="#c8433d" stroke-width="1.35" stroke-linecap="round">${chemins.join('')}</g>`
}

export const EXCLAMATION = facette([[-3.3, -17], [0, -17], [0, 0]], '#d8493c') + facette([[0, -17], [3.3, -17], [0, 0]], '#b0362f')
  + facette([[-2.5, 5], [0, 2.4], [0, 7.6]], '#d8493c') + facette([[2.5, 5], [0, 2.4], [0, 7.6]], '#b0362f')

/** « ! » de l'humeur Surprise. */
function exclamation(d: Deroule, t: number): string {
  const v = t - d.surprise - 0.2
  const fin = d.bulles[0]
  if (v <= 0 || t >= fin + 0.1) return ''
  return `<g opacity="${1 - doux((t - fin) / 0.1)}" transform="translate(77 27) rotate(9) scale(${pop(v / 0.2)})">${EXCLAMATION}</g>`
}

/** Étoiles de joie ; `fixe` : déjà là, sans scintiller (animations réduites). */
export function etoiles(depuis: number, fixe = false): string {
  if (depuis <= 0) return ''
  return ETOILES.map(([x, y, rayon, retard], i) => {
    if (fixe) return etoile(x, y, rayon, 0)
    const taille = pop((depuis - retard) / 0.3) * (1 + 0.16 * Math.sin(depuis * 4.2 + i * 1.7))
    return etoile(x, y, rayon * taille, 0.12 * Math.sin(depuis * 2.1 + i))
  }).join('')
}

/** Devant Barza. */
export function effets(d: Deroule, t: number): string {
  return traits(d, t) + exclamation(d, t) + etoiles(t - d.bulles[3] - 0.16)
}

const ECLAIR = facette([[3, -26], [-14, 3], [-1, 2]], '#d8493c') + facette([[3, -26], [-1, 2], [7, -7]], '#e8675a')
  + facette([[-1, 2], [16, -6], [-5, 26]], '#c23a30') + facette([[-1, 2], [7, -7], [16, -6]], '#e8675a')

/** Contenu de la bulle de douleur : deux éclairs qui battent (compris dans toutes les langues). */
export function eclairs(d: Deroule, t: number): string {
  const taille = (dephasage: number) => 1 + 0.13 * Math.sin((t - d.choc) * 22 + dephasage)
  return `<g transform="translate(40 43) rotate(-14) scale(${taille(0)})">${ECLAIR}</g>`
    + `<g transform="translate(67.5 38) rotate(15) scale(${0.64 * taille(2)})">${ECLAIR}</g>`
}

/** Contour de la bulle de douleur : douze piquants, dont un s'allonge vers le bec. */
export const PIQUANTS = (() => {
  const points = Array.from({ length: 24 }, (_, i): Point => {
    const a = (i / 24) * 2 * Math.PI - Math.PI / 2
    const r = i % 2 ? 0.74 : i % 4 ? 1.04 : 0.95
    return [52 + Math.cos(a) * r * 46, 41 + Math.sin(a) * r * 39]
  })
  points[14] = [10, 96]
  return `M${ligne(points)}z`
})()
