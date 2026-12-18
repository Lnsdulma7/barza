// Étapes en papier plié du chemin « Ta route » (charte origami : lumière en haut à gauche, facettes, aplats).
// Chaînes SVG générées une fois par couleur et par taille, posées avec {@html}.

const hx = (h: string) => { const s = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(s.substr(i, 2), 16)) }
const toh = (a: number[]) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
export const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return toh(A.map((v, i) => v + (B[i] - v) * t)) }
const shade = (c: string, f: number) => (f >= 1 ? mix(c, '#fffdf8', Math.min(1, (f - 1) * 1.6)) : mix(c, '#2b1f30', Math.min(1, (1 - f) * 1.1)))
const f1 = (n: number) => n.toFixed(1)
const LIGHT = -0.75 * Math.PI

const cache = new Map<string, string>()

/** Polygone plié à `n` côtés, sommet décalé vers la lumière, une facette par côté, ombre portée douce. */
export function paperNode(r: number, col: string, n = 8, rot = 0): string {
  const id = `${r}|${col}|${n}|${rot}`
  const hit = cache.get(id)
  if (hit) return hit
  const pad = 8, W = r * 2 + pad * 2, c = r + pad
  const pts = Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * 2 * Math.PI - Math.PI / 2; return [c + r * Math.cos(a), c + r * Math.sin(a)] })
  const ap = [c - r * 0.14, c - r * 0.18]
  let s = `<ellipse cx="${c + 2}" cy="${f1(c + r * 0.92)}" rx="${f1(r * 0.82)}" ry="${f1(r * 0.2)}" fill="#2a1a10" opacity=".16"/>`
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]
    const th = Math.atan2((a[1] + b[1]) / 2 - c, (a[0] + b[0]) / 2 - c)
    const k = shade(col, 0.9 + 0.24 * Math.cos(th - LIGHT))
    s += `<polygon points="${f1(ap[0])},${f1(ap[1])} ${f1(a[0])},${f1(a[1])} ${f1(b[0])},${f1(b[1])}" fill="${k}" stroke="${k}" stroke-width=".4" stroke-linejoin="round"/>`
  }
  s += pts.map((p) => `<line x1="${f1(ap[0])}" y1="${f1(ap[1])}" x2="${f1(p[0])}" y2="${f1(p[1])}" stroke="#fffdf8" stroke-opacity=".28" stroke-width=".7"/>`).join('')
  const out = `<svg viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" aria-hidden="true" focusable="false">${s}</svg>`
  cache.set(id, out)
  return out
}

const G: Record<string, string> = {
  parle: '<path d="M4 5h16v10H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  livre: '<path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z"/><path d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z"/>',
  coffre: '<path d="M3 10h18v10H3z"/><path d="M3 10c0-4 3-6 9-6s9 2 9 6"/><path d="M10 12h4v4h-4z"/>',
  cadenas: '<path d="M6 11h12v9H6z"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  nid: '<path d="M3 13c2 5 16 5 18 0"/><path d="M4 13c3 2 13 2 16 0"/><circle cx="10" cy="11" r="2.2"/><circle cx="14.5" cy="11" r="2.2"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
}
export type Glyph = keyof typeof G
/** Pictogramme au trait (blanc sur l'étape pliée). */
export const glyph = (k: string, s = 30, col = '#fffdf8') =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${col}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${G[k] ?? ''}</svg>`

/** Couleur de papier de chaque ville (bandes et étapes faites). */
export const CITY_COL: Record<string, string> = {
  chisinau: '#c9553f', orhei: '#c98a2e', soroca: '#3f8197', balti: '#5a6fb3',
  cahul: '#2f9196', saharna: '#4f8a46', cricova: '#86426a', ungheni: '#c4673a',
}
