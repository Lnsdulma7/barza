// Emblème d'un rang : médaille ronde à 16 facettes, ailes de papier qui s'étoffent de rang en rang.
// Rend du SVG sous forme de texte ; les groupes .ai (aile), .pl (plume), .an (médaille) et .lo (losange) sont animés.
import { RANGS, type RangId } from '../../../engine/social'
import { metal } from '../images'

/** Sombre, moyen, clair. */
export const TONS: Record<RangId, [string, string, string]> = {
  bronze: ['#6e3f1c', '#b0703a', '#f2b884'],
  argent: ['#5f6672', '#aab2bc', '#f6f9fc'],
  or: ['#8a5d0e', '#d9a527', '#fff0a6'],
  platine: ['#1f5f66', '#6fb5b4', '#e4faf5'],
  rubis: ['#7a1526', '#cf3f50', '#ffb9b2'],
  diamant: ['#28479c', '#6fa3ec', '#f0f8ff'],
}
/** Couleur de fond des écrans et des lignes, par rang. */
export const HALOS: Record<RangId, string> = {
  bronze: '#e3a877', argent: '#c3ccd6', or: '#f5cd62', platine: '#93d3cd', rubis: '#f0918c', diamant: '#a3c8f7',
}
const GRIS: [string, string, string] = ['#a89f90', '#d5ccbd', '#f3ede2']

const PLUMES = [0, 2, 3, 4, 5, 6]
/** Angles des losanges, comptés depuis le haut de la médaille. */
const LOSANGES: Partial<Record<RangId, number[]>> = { or: [0], platine: [-0.55, 0, 0.55], rubis: [-1.05, -0.52, 0, 0.52, 1.05] }

type Point = [number, number]
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function melange(a: string, b: string, t: number): string {
  const x = rgb(a)
  const y = rgb(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
const poly = (points: Point[], couleur: string, plus = '') =>
  `<polygon points="${points.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}" fill="${couleur}"${plus}/>`

const CX = 100
const CY = 74
const FACETTES = 16

let decoupes = 0

export function emblemeSvg(rang: RangId, largeur = 120, grise = false, nom = ''): string {
  const tons = grise ? GRIS : TONS[rang]
  /** 0 = sombre, 0,5 = moyen, 1 = clair. */
  const ton = (t: number) => {
    const u = Math.max(0, Math.min(1, t))
    return u < 0.5 ? melange(tons[0], tons[1], u * 2) : melange(tons[1], tons[2], u * 2 - 1)
  }
  const i = RANGS.indexOf(rang)
  const ailes = [-1, 1].map((d) => aile(d, i, ton)).join('')

  const cercle = (rayon: number) =>
    Array.from({ length: FACETTES }, (_, k): Point => {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / FACETTES
      return [CX + rayon * Math.cos(a), CY + rayon * Math.sin(a)]
    })
  const dehors = cercle(46)
  const dedans = cercle(35)
  let medaille = poly(dehors.map(([x, y]) => [x + 1, y + 3]), tons[0], ' opacity=".45"')
  for (let k = 0; k < FACETTES; k++) {
    const j = (k + 1) % FACETTES
    const a = -Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / FACETTES
    const lumiere = 0.5 + 0.5 * (Math.cos(a) * -0.55 + Math.sin(a) * -0.83)
    medaille += poly([dehors[k], dehors[j], dedans[j]], ton(lumiere + 0.08)) + poly([dehors[k], dedans[j], dedans[k]], ton(lumiere - 0.1))
  }
  medaille += poly(dedans, ton(0.34))
  medaille += poly([...[12, 13, 14, 15, 0, 1, 2].map((k) => dedans[k]), [CX, CY]], ton(0.44))
  const decoupe = `embleme-${++decoupes}`
  medaille += `<clipPath id="${decoupe}">${poly(dedans, '#000')}</clipPath>`
  medaille += `<image clip-path="url(#${decoupe})" href="${metal(grise ? 'gris' : rang)}" x="${CX - 36}" y="${CY - 31}" width="72" height="72"/>`
  medaille += (LOSANGES[rang] ?? []).map((angle) => losange(-Math.PI / 2 + angle, tons, ton)).join('')
  if (rang === 'diamant') medaille += couronne(ton)

  return `<svg class="emb" viewBox="0 2 200 122" width="${largeur}" height="${largeur * 0.61}" role="img" aria-label="${nom}">${ailes}<g class="an" style="transform-origin:${CX}px ${CY}px">${medaille}</g></svg>`
}

function aile(d: number, i: number, ton: (t: number) => string): string {
  let plumes = ''
  for (let k = PLUMES[i] - 1; k >= 0; k--) {
    const a = -0.62 + k * 0.27
    const long = 64 + i * 4 - k * 5.5
    const x = CX + d * 30
    const y = CY + 2 + k * 5
    const cos = Math.cos(a)
    const sin = Math.sin(a)
    const q = (u: number, v: number): Point => [x + d * (u * cos - v * sin), y + u * sin + v * cos]
    const t = 0.36 + k * 0.05
    plumes += `<g class="pl" data-d="${d}" data-k="${k}" style="transform-origin:${x}px ${y}px">`
    plumes += poly([q(0, -5), q(long * 0.72, -7.5), q(long, 0)], ton(t + 0.36))
    plumes += poly([q(0, -5), q(long, 0), q(long * 0.7, 7), q(0, 6)], ton(t + 0.02))
    plumes += '</g>'
  }
  return `<g class="ai" data-d="${d}" style="transform-origin:${CX + d * 30}px ${CY + 6}px">${plumes}</g>`
}

function losange(a: number, tons: [string, string, string], ton: (t: number) => string): string {
  const r = 6
  const x = CX + 41 * Math.cos(a)
  const y = CY + 41 * Math.sin(a)
  return `<g class="lo" style="transform-origin:${x}px ${y}px">`
    + poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], tons[0])
    + poly([[x, y - r + 1.5], [x + r - 1.5, y], [x, y]], tons[2])
    + poly([[x, y - r + 1.5], [x - r + 1.5, y], [x, y]], ton(0.7))
    + '</g>'
}

/** Trois pointes au-dessus de la médaille, pour le sommet. */
function couronne(ton: (t: number) => string): string {
  return [[-25, 13, -0.5], [25, 13, 0.5], [0, 22, 0]]
    .map(([dx, h, penche]) => {
      const x = CX + dx
      const y = CY - Math.sqrt(46 * 46 - dx * dx) + 7
      const sommet: Point = [x + penche * 8, y - h - 5]
      return poly([[x - 11, y], sommet, [x, y + 3]], ton(0.72)) + poly([sommet, [x + 11, y], [x, y + 3]], ton(0.3))
    })
    .join('')
}
