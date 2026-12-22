// Écu d'acier à losange d'émail rouge, porté par les boss (choix de Léo le 2026-12-22, variante « M2 »).
// Origami : huit facettes triangulaires d'acier, éclairées depuis le haut à gauche, un losange d'émail, trois rivets.
// Le SVG est fabriqué en code (pas de fichier) ; `half` ne garde que la moitié gauche ou droite, pour l'animation du bris.

const hex = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const toHex = (c: number[]): string => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')

function ramp(stops: string[], t: number): string {
  const u = Math.max(0, Math.min(1, t))
  const n = stops.length - 1
  const i = Math.min(n - 1, Math.floor(u * n))
  const f = u * n - i
  const a = hex(stops[i])
  const b = hex(stops[i + 1])
  return toHex(a.map((v, k) => v + (b[k] - v) * f))
}

const ACIER = ['#151b24', '#3a4555', '#77879b', '#b9c6d4', '#e9f0f7', '#ffffff']
const EMAIL = ['#3a0806', '#7d1710', '#bf2f22', '#e9584a', '#ff9d8f', '#ffe3dd']

type Pt = [number, number]
const LIGHT = (-135 * Math.PI) / 180
const shade = (angle: number, base: number, amp: number): number => base + amp * Math.cos(angle - LIGHT)

const SHAPE: Pt[] = [[23, 1.5], [44, 7], [44, 24], [38.5, 38], [23, 50.5], [7.5, 38], [2, 24], [2, 7]]
const CENTRE: Pt = [23, 23]
const LOSANGE: Pt[] = [[23, 11], [33, 24], [23, 38], [13, 24]]
const LOSANGE_CENTRE: Pt = [23, 24]
const RIVETS: Pt[] = [[23, 6], [39, 10], [7, 10]]
const CONTOUR = 'M' + SHAPE.map((p) => p.join(',')).join('L') + 'Z'

interface Facet { pts: Pt[]; t: number; metal: string[] }

/** Facettes autour d'un centre : une par côté du polygone. */
function fan(poly: Pt[], c: Pt, base: number, amp: number, metal: string[]): Facet[] {
  return poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length]
    const angle = Math.atan2((p[1] + q[1]) / 2 - c[1], (p[0] + q[0]) / 2 - c[0])
    return { pts: [c, p, q], t: shade(angle, base, amp), metal }
  })
}

const FACETS: Facet[] = [...fan(SHAPE, CENTRE, 0.5, 0.48, ACIER), ...fan(LOSANGE, LOSANGE_CENTRE, 0.55, 0.4, EMAIL)]

let uid = 0

/** SVG de l'écu (46 × 52, marge de 2). `half` : ne montre que la moitié gauche ou droite (bris). */
export function ecuSvg(half?: 'g' | 'd'): string {
  const id = `ecu${uid++}`
  let defs = `<clipPath id="${id}c"><path d="${CONTOUR}"/></clipPath>`
    + `<radialGradient id="${id}h" cx=".3" cy=".22" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
  let body = ''
  FACETS.forEach((f, i) => {
    defs += `<linearGradient id="${id}f${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ramp(f.metal, f.t + 0.16)}"/><stop offset=".55" stop-color="${ramp(f.metal, f.t)}"/><stop offset="1" stop-color="${ramp(f.metal, f.t - 0.2)}"/></linearGradient>`
    body += `<polygon points="${f.pts.map((p) => p.join(',')).join(' ')}" fill="url(#${id}f${i})" stroke="${ramp(f.metal, f.t - 0.32)}" stroke-width=".35" stroke-linejoin="round"/>`
  })
  const rivets = RIVETS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${ramp(ACIER, 0.25)}"/><circle cx="${x - 0.45}" cy="${y - 0.5}" r="1.05" fill="${ramp(ACIER, 0.95)}"/>`).join('')
  if (half) defs += `<clipPath id="${id}m"><rect x="${half === 'g' ? -2 : 23}" y="-2" width="25" height="56"/></clipPath>`
  const cut = half ? `clip-path="url(#${id}m)"` : ''
  return `<svg viewBox="-2 -2 50 56" aria-hidden="true" focusable="false"><defs>${defs}</defs>`
    + `<g ${cut}><g clip-path="url(#${id}c)">${body}</g>${rivets}`
    + `<path d="${CONTOUR}" fill="url(#${id}h)"/>`
    + `<path d="${CONTOUR}" fill="none" stroke="${ramp(ACIER, 0.05)}" stroke-width="1.2"/></g></svg>`
}
