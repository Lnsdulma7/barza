// Glace en origami (v0.43) : remplace la glace en pixels de la v0.41 (gel, dégel, givre d'accueil). Tout est du SVG généré à partir
// de la taille réelle de l'écran, déterministe à graine donnée (tests). Aucun accès au DOM ici.
//  - givre : facettes de glace pliées qui gagnent l'écran des bords vers le centre, par vagues (8 groupes, pas une animation par facette) ;
//  - fougères : branches de petites feuilles de papier blanc, une animation par fougère ;
//  - cristal : le flocon origami à 6 branches du gel ;
//  - plaques : la grande vitre du dégel (≈ 95 px, 4 facettes chacune), qui se fissure puis part en éclats (volée) ;
//  - bord : liseré fixe de l'accueil entre le gel et le dégel.
import { P, ell, f1, lam, oLeaf, oStrip, blob, rng, shade, tri } from '../origami/prims.js'

export const ICE = '#c4e5f8'
type Pt = [number, number]
type Pt3 = [number, number, number]

export interface Facette { pts: Pt[]; cx: number; cy: number; col: string; a: number; t: number }

/** Sommets pliés (hauteur aléatoire) sur une grille irrégulière, deux triangles par case. */
export function facettesGivre(W: number, H: number, seed: number, epais = 0, cell = Math.max(30, Math.round(W / 12))): Facette[] {
  const R = rng(seed), nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1, V: Pt3[] = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const bord = i === 0 || j === 0 || i === nx || j === ny
    V.push([i * cell + (bord ? 0 : (R() - 0.5) * cell * 0.7), j * cell + (bord ? 0 : (R() - 0.5) * cell * 0.7), R() * cell * 0.9])
  }
  const at = (i: number, j: number) => V[j * (nx + 1) + i]
  const out: Facette[] = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1)
    const duo: Pt3[][] = (i + j) % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]
    for (const t of duo) {
      const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3
      if (cx < -4 || cy < -4 || cx > W + 4 || cy > H + 4) continue
      const e = Math.max(0, Math.min(cx, cy, W - cx, H - cy)) / (W / 2)
      const k = 0.7 + 0.55 * lam(t[0], t[1], t[2])
      const col = shade(R() < 0.12 ? '#eef8ff' : ICE, k)
      const al = Math.min(0.95, 0.26 + epais + 0.62 * Math.pow(1 - Math.min(1, e * 1.5), 2) + (R() - 0.5) * 0.1)
      out.push({ pts: t.map((p) => [p[0], p[1]] as Pt), cx, cy, col, a: al, t: Math.max(0, Math.pow(e, 0.85) * 1.15 + (R() - 0.5) * 0.22 + 0.04) })
    }
  }
  return out
}

export const VAGUES = 8
/** Facettes regroupées en vagues : une animation par groupe (et non par triangle). `t` va de 0 à ~1,2 s. */
export function givreSvg(W: number, H: number, f: Facette[]): string {
  const g: string[] = Array.from({ length: VAGUES }, () => '')
  for (const q of f) {
    const v = Math.min(VAGUES - 1, Math.floor((q.t / 1.2) * VAGUES))
    g[v] += `<polygon points="${P(q.pts)}" fill="${q.col}" fill-opacity="${q.a.toFixed(2)}" stroke="#fff" stroke-opacity=".16" stroke-width=".8" stroke-linejoin="round"/>`
  }
  return g.map((s, v) => `<g class="vague" style="--t:${((v / VAGUES) * 1.2).toFixed(2)}s">${s}</g>`).join('')
}

/** Fougères de givre : feuilles de papier blanc qui partent des coins et des bords (une animation par fougère). */
export function fougeresSvg(W: number, H: number, seed: number, n = 9): string {
  const R = rng(seed)
  let s = ''
  const departs: [number, number, number][] = [[0, 0, 0.8], [W, 0, 2.35], [0, H, -0.8], [W, H, -2.35]]
  for (let i = 0; i < n - 4; i++) {
    const cote = i % 4
    departs.push(cote === 0 ? [R() * W, 0, Math.PI / 2] : cote === 1 ? [W, R() * H, Math.PI] : cote === 2 ? [R() * W, H, -Math.PI / 2] : [0, R() * H, 0])
  }
  departs.forEach(([x0, y0, a0]) => {
    let x = x0, y = y0, a = a0 + (R() - 0.5) * 0.7
    const len = 6 + ((R() * 5) | 0), st = 10 + R() * 3, t0 = R() * 0.22
    let g = ''
    for (let k = 0; k < len; k++) {
      const nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st, w = Math.max(1.2, 3.4 - k * 0.2), L = Math.max(5, 15 - k * 0.8)
      const l1: Pt = [nx + Math.cos(a + 0.95) * L, ny + Math.sin(a + 0.95) * L], l2: Pt = [nx + Math.cos(a - 0.95) * L, ny + Math.sin(a - 0.95) * L]
      g += oStrip('#e8f6ff', [[x, y], [nx, ny]], 0.9) + oLeaf('#f4fbff', [nx, ny], l1, w) + oLeaf('#f4fbff', [nx, ny], l2, w)
      x = nx; y = ny; a += (R() - 0.5) * 0.35
    }
    s += `<g class="fougere" style="--t:${t0.toFixed(2)}s">${g}</g>`
  })
  return s
}

/** Cristal du gel : flocon origami à 6 branches, viewBox -50 -50 100 100. */
export function cristalSvg(): string {
  const rot = (p: Pt, k: number): Pt => { const c = Math.cos(k), sn = Math.sin(k); return [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c] }
  let s = ''
  for (let i = 0; i < 6; i++) {
    const k = (i * Math.PI) / 3
    s += oLeaf('#cfeafa', rot([0, -6], k), rot([0, -44], k), 6.5)
    s += oLeaf('#eaf7ff', rot([0, -24], k), rot([-12, -34], k), 3.2) + oLeaf('#eaf7ff', rot([0, -24], k), rot([12, -34], k), 3.2)
    s += oLeaf('#ffffff', rot([0, -12], k), rot([-7, -19], k), 2) + oLeaf('#ffffff', rot([0, -12], k), rot([7, -19], k), 2)
  }
  s += blob('#ffffff', ell(0, 0, 9, 9, 0, 6, 0.52), [-1, -1], 6, 3, 0.5)
  return `<svg class="cristal-o" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">${s}</svg>`
}

/** Liseré de givre de l'accueil : seulement les facettes de bord (≈ 24 px) et les fougères des coins, fixe, sans animation. */
export function bordSvg(W: number, H: number, marge = 26): string {
  const f = facettesGivre(W, H, 11).filter((q) => Math.min(q.cx, q.cy, W - q.cx, H - q.cy) < marge)
  const s = f.map((q) => `<polygon points="${P(q.pts)}" fill="${q.col}" fill-opacity="${Math.min(0.55, q.a).toFixed(2)}"/>`).join('')
  return `<svg viewBox="0 0 ${f1(W)} ${f1(H)}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${s}${fougeresSvg(W, H, 5, 8).replace(/class="fougere"/g, 'class="fougere fixe"')}</svg>`
}

// ————— Dégel : grandes plaques —————
export interface Plaque { pts: Pt[]; cx: number; cy: number; a: number; svg: string; aire: number }

/** La vitre du dégel : plaques de ≈ 95 px, chacune découpée en 1, 2 (diagonale) ou 4 facettes autour d'un sommet haut. */
export function plaques(W: number, H: number, seed: number, epais = 0): Plaque[] {
  const R = rng(seed), nx = Math.max(3, Math.round(W / 95)), ny = Math.max(5, Math.round(H / 96)), cw = W / nx, ch = H / ny, V: Pt[] = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const ex = i === 0 || i === nx, ey = j === 0 || j === ny
    V.push([i * cw + (ex ? 0 : (R() - 0.5) * cw * 0.55), j * ch + (ey ? 0 : (R() - 0.5) * ch * 0.55)])
  }
  const at = (i: number, j: number) => V[j * (nx + 1) + i]
  const polys: Pt[][] = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], r = R()
    if (r < 0.22) polys.push([q[0], q[1], q[2]], [q[0], q[2], q[3]])
    else if (r < 0.44) polys.push([q[0], q[1], q[3]], [q[1], q[2], q[3]])
    else polys.push(q)
  }
  return polys.map((pts) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
    const e = Math.max(0, Math.min(cx, cy, W - cx, H - cy)) / (W / 2)
    const a = Math.min(0.93, 0.5 + epais + 0.35 * Math.pow(1 - Math.min(1, e * 1.4), 2) + (R() - 0.5) * 0.08)
    const haut: Pt3 = [cx + (R() - 0.5) * 26, cy + (R() - 0.5) * 26, 18 + R() * 16]
    const P3: Pt3[] = pts.map((p) => [p[0], p[1], R() * 4])
    let svg = ''
    for (let k = 0; k < P3.length; k++) {
      const A = P3[k], B = P3[(k + 1) % P3.length]
      svg += tri(R() < 0.15 ? '#e6f5ff' : ICE, A, B, haut)
    }
    svg += `<path d="${P3.map((p) => `M${f1(haut[0])},${f1(haut[1])} L${f1(p[0])},${f1(p[1])}`).join(' ')}" stroke="#fff" stroke-opacity=".35" stroke-width=".7" fill="none"/>`
    const aire = Math.abs(pts.reduce((s, p, k) => { const q = pts[(k + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) / 2
    return { pts, cx, cy, a, svg, aire }
  })
}

/** SVG de la vitre : chaque plaque = un groupe (face + dos pour le retournement + arête qui se marque à la fissure). */
export function plaquesSvg(pl: Plaque[]): string {
  return pl.map((q) => {
    const pts = P(q.pts)
    return `<g class="pl" opacity="${q.a.toFixed(2)}"><g class="face">${q.svg}</g><polygon class="dos" points="${pts}" fill="${shade(ICE, 0.55)}" visibility="hidden"/><polygon class="arete" points="${pts}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/></g>`
  }).join('')
}

/** Étoile d'impact d'un coup de bec (7 rayons, trait blanc sous un trait sombre), centrée en (x, y). */
export function impactSvg(x: number, y: number, grand: boolean): string {
  let s = ''
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + x * 0.1, L = (grand ? 40 : 16) + ((y * 7 + k * 13) % 12)
    s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + Math.cos(a) * L)}" y2="${f1(y + Math.sin(a) * L)}"/>`
  }
  return `<g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8">${s}</g><g stroke="#14405c" stroke-width="1.3" stroke-linecap="round">${s}</g>`
}

/** Plaques marquées d'une fissure : celles dont le centre est à moins de `r` du point. */
export function plaquesProches(pl: Plaque[], x: number, y: number, r: number): number[] {
  const out: number[] = []
  pl.forEach((q, i) => { if (Math.hypot(q.cx - x, q.cy - y) < r) out.push(i) })
  return out
}

// ————— Dégel : la vitre éclate —————
export interface Eclat { i: number; cx: number; cy: number; x: number; y: number; vx: number; vy: number; g: number; r: number; vr: number; f: number; vf: number; d: number; parti: boolean }

/** Éclats : `radial` (D1, ça jaillit du point de départ) ou `fall` (D2, les morceaux tombent du haut vers le bas). Les grandes plaques tournent moins. */
export function eclats(pl: Plaque[], mode: 'radial' | 'fall', fx: number, fy: number, H: number, rnd: () => number = Math.random): Eclat[] {
  return pl.map((q, i) => {
    const dx = q.cx - fx, dy = q.cy - fy, L = Math.hypot(dx, dy) || 1, lourd = Math.min(1, 4000 / (q.aire || 4000))
    if (mode === 'radial') {
      const v = (3.6 + rnd() * 3) * (1 - Math.min(0.6, L / 800))
      return { i, cx: q.cx, cy: q.cy, x: 0, y: 0, vx: (dx / L) * v, vy: (dy / L) * v - 2, g: 0.34, r: 0, vr: (rnd() - 0.5) * 4 * lourd, f: 0, vf: (0.03 + rnd() * 0.08) * lourd, d: Math.floor(L / 55), parti: false }
    }
    return { i, cx: q.cx, cy: q.cy, x: 0, y: 0, vx: (rnd() - 0.5), vy: 0, g: 0.26 + rnd() * 0.08, r: 0, vr: (rnd() - 0.5) * 2 * lourd, f: 0, vf: (0.02 + rnd() * 0.06) * lourd, d: Math.floor(((H - q.cy) / H) * 18 + rnd() * 8), parti: false }
  })
}

/** Avance un éclat d'une image. Renvoie false quand il est sorti de l'écran. */
export function avance(e: Eclat, H: number): boolean {
  if (e.d > 0) { e.d--; return true }
  e.vy += e.g; e.x += e.vx; e.y += e.vy; e.r += e.vr; e.f += e.vf
  return e.y + e.cy <= H + 60
}

/** Attribut transform d'un éclat (retournement = écrasement vertical autour de son centre). */
export function transformEclat(e: Eclat): string {
  const c = Math.cos(e.f)
  return `translate(${f1(e.cx + e.x)} ${f1(e.cy + e.y)}) rotate(${f1(e.r)}) scale(1 ${Math.max(0.06, Math.abs(c)).toFixed(2)}) translate(${f1(-e.cx)} ${f1(-e.cy)})`
}
