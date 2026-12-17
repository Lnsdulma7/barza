// Glace en pixel art (v0.41) : vitre de givre dessinée pixel par pixel sur un canvas de 1 pixel = 2 pixels d'écran, comme la scène du feu.
// Utilisée par la page Gel (le givre pousse), le dégel (fissures puis éclats) et le givre de bord de l'accueil. Tout est déterministe
// à graine donnée (tests) et ne touche ni au réseau ni au DOM, sauf les canvas d'éclats.

export function mulberry(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Bruit de valeur lissé : variations douces de l'épaisseur du givre. */
function vnoise(R: () => number, cell: number, w: number, h: number) {
  const gw = Math.ceil(w / cell) + 2
  const gh = Math.ceil(h / cell) + 2
  const g = new Float32Array(gw * gh).map(() => R())
  const sm = (t: number) => t * t * (3 - 2 * t)
  return (x: number, y: number) => {
    const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0
    const tx = sm(fx - ix), ty = sm(fy - iy)
    const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1]
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty
  }
}

export interface Pane {
  w: number
  h: number
  /** Couleur finale RGBA de chaque pixel de glace. */
  col: Uint8ClampedArray
  /** Instant (0 à ~1,2) où le givre atteint chaque pixel : il pousse des bords vers le centre, plus vite le long des fougères. */
  t: Float32Array
  /** 1 sur les fougères de givre (traits blancs fins). */
  fern: Uint8Array
}

export function buildPane(w: number, h: number, seed: number, thick = 0): Pane {
  const R = mulberry(seed), N = w * h
  const n1 = vnoise(R, 22, w, h), n2 = vnoise(R, 7, w, h)
  const col = new Uint8ClampedArray(N * 4)
  const t = new Float32Array(N)
  const fernT = new Float32Array(N).fill(-1)
  const nSites = 60
  const S: [number, number, number][] = []
  for (let i = 0; i < nSites; i++) S.push([R() * w, R() * h, R()])
  const cell = new Int16Array(N)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let b = 1e9, bi = 0
    for (let i = 0; i < nSites; i++) { const dx = S[i][0] - x, dy = S[i][1] - y, d = dx * dx + dy * dy; if (d < b) { b = d; bi = i } }
    cell[y * w + x] = bi
  }
  // Fougères : des marcheurs partent des bords et des coins, se ramifient et laissent un trait fin.
  type Walker = { x: number; y: number; a: number; len: number; t0: number; gen: number }
  const walkers: Walker[] = []
  for (let i = 0; i < 38; i++) {
    const side = (R() * 4) | 0
    let x: number, y: number, a: number
    if (side === 0) { x = R() * w; y = 0; a = Math.PI / 2 } else if (side === 1) { x = w - 1; y = R() * h; a = Math.PI }
    else if (side === 2) { x = R() * w; y = h - 1; a = -Math.PI / 2 } else { x = 0; y = R() * h; a = 0 }
    a += (R() - 0.5) * 1.2
    walkers.push({ x, y, a, len: 14 + R() * 34, t0: R() * 0.25, gen: 0 })
  }
  for (const [x, y, a] of [[0, 0, 0.8], [w - 1, 0, 2.4], [0, h - 1, -0.8], [w - 1, h - 1, -2.4]] as const)
    for (let k = 0; k < 4; k++) walkers.push({ x, y, a: a + (R() - 0.5) * 0.9, len: 34 + R() * 40, t0: R() * 0.1, gen: 0 })
  while (walkers.length) {
    const wk = walkers.pop()!
    let x = wk.x, y = wk.y, a = wk.a
    for (let s = 0; s < wk.len; s++) {
      x += Math.cos(a); y += Math.sin(a); a += (R() - 0.5) * 0.25
      const ix = x | 0, iy = y | 0
      if (ix < 0 || iy < 0 || ix >= w || iy >= h) break
      const tt = wk.t0 + s * 0.012, k = iy * w + ix
      if (fernT[k] < 0 || tt < fernT[k]) fernT[k] = tt
      if (wk.gen < 2 && R() < 0.09) walkers.push({ x, y, a: a + (R() < 0.5 ? 1 : -1) * (0.8 + R() * 0.4), len: (wk.len - s) * 0.45, t0: tt, gen: wk.gen + 1 })
      if (wk.gen < 3 && s % 3 === 0) {
        const b = a + (s % 6 ? 1.05 : -1.05), px = (x + Math.cos(b) * 2) | 0, py = (y + Math.sin(b) * 2) | 0
        if (px >= 0 && py >= 0 && px < w && py < h) { const kk = py * w + px; if (fernT[kk] < 0) fernT[kk] = tt + 0.02 }
      }
    }
  }
  const fern = new Uint8Array(N)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x
    const e = Math.min(x, y, w - 1 - x, h - 1 - y) / (w / 2)
    const sh = S[cell[k]][2]
    const nn = n1(x, y), nf = n2(x, y)
    let a = 0.26 + thick + 0.46 * Math.pow(1 - Math.min(1, e * 1.7), 2) + (sh - 0.5) * 0.05 + (nn - 0.5) * 0.12 + (nf - 0.5) * 0.05
    let r = 196 + sh * 30, g = 228 + sh * 18, b = 246
    const edge = (x < w - 1 && cell[k + 1] !== cell[k]) || (y < h - 1 && cell[k + w] !== cell[k])
    if (edge && nf > 0.35) { r = 228; g = 244; b = 255; a += 0.07 }
    if (fernT[k] >= 0) { r = 240; g = 250; b = 255; a = 0.8; fern[k] = 1 }
    if (R() < 0.0025) { r = g = b = 255; a = 1 }
    col[k * 4] = r; col[k * 4 + 1] = g; col[k * 4 + 2] = b; col[k * 4 + 3] = Math.max(0, Math.min(1, a)) * 255
    t[k] = fernT[k] >= 0 ? fernT[k] : Math.max(0, Math.pow(e, 0.85) + (nn - 0.5) * 0.45 + (nf - 0.5) * 0.12 + 0.05)
  }
  return { w, h, col, t, fern }
}

/** Dessine la vitre à l'instant `t` (secondes) : le givre a gagné tous les pixels dont l'instant est passé. */
export function paintFrost(ctx: CanvasRenderingContext2D, img: ImageData, p: Pane, t: number, alpha = 1) {
  const d = img.data, col = p.col, T = p.t
  for (let k = 0, n = p.w * p.h; k < n; k++) {
    const i = k * 4, tr = t - T[k]
    if (tr <= 0) { d[i + 3] = 0; continue }
    let r = col[i], g = col[i + 1], b = col[i + 2], a = col[i + 3] * Math.min(1, tr / 0.12) * alpha
    if (tr < 0.06) { r = (r + 510) / 3; g = (g + 510) / 3; b = 255; a = Math.min(255, a + 90 * alpha) } // front de gel : un liseré brillant
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a
  }
  ctx.putImageData(img, 0, 0)
}

/** Givre de bord de l'accueil : seulement les fougères et une fine bordure, à moins de ~24 px (écran) des bords. */
export function paintEdgeFrost(ctx: CanvasRenderingContext2D, img: ImageData, p: Pane) {
  const d = img.data, col = p.col, T = p.t
  for (let k = 0, n = p.w * p.h; k < n; k++) {
    const i = k * 4, t = T[k]
    d[i] = col[i]; d[i + 1] = col[i + 1]; d[i + 2] = col[i + 2]
    d[i + 3] = p.fern[k] && t < 0.12 ? 190 : t < 0.03 ? 60 : t < 0.06 ? (60 * (0.06 - t)) / 0.03 : 0
  }
  ctx.putImageData(img, 0, 0)
}

export interface Cracks {
  /** Cellule de chaque pixel (les cellules deviennent des éclats). */
  cell: Int16Array
  /** Distance au centre pour les pixels qui sont sur une fissure, -1 ailleurs. */
  crk: Float32Array
  n: number
}

/** Réseau de fissures : `radial` (rayons et anneaux autour du centre) ou `big` (quelques grands morceaux). */
export function buildCracks(p: Pane, seed: number, cx: number, cy: number, mode: 'radial' | 'big'): Cracks {
  const R = mulberry(seed), { w, h } = p, N = w * h
  const S: [number, number][] = []
  if (mode === 'radial') {
    S.push([cx, cy])
    for (const [r, n] of [[16, 6], [40, 10], [78, 14], [130, 18], [200, 22], [290, 26]] as const) {
      const o = R() * 6
      for (let i = 0; i < n; i++) { const a = o + (i / n) * Math.PI * 2 + (R() - 0.5) * 0.3; S.push([cx + Math.cos(a) * r * (0.85 + R() * 0.3), cy + Math.sin(a) * r * (0.85 + R() * 0.3)]) }
    }
  } else for (let i = 0; i < 13; i++) S.push([R() * w, R() * h])
  const cell = new Int16Array(N), crk = new Float32Array(N).fill(-1)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let b = 1e9, bi = 0
    for (let i = 0; i < S.length; i++) { const dx = S[i][0] - x, dy = S[i][1] - y, d = dx * dx + dy * dy; if (d < b) { b = d; bi = i } }
    cell[y * w + x] = bi
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, c = cell[k]
    if ((x < w - 1 && cell[k + 1] !== c) || (y < h - 1 && cell[k + w] !== c)) crk[k] = Math.hypot(x - cx, y - cy)
  }
  return { cell, crk, n: S.length }
}

/** Vitre entière + fissures : `radius` (D1, la fissure grandit depuis le centre) et/ou des impacts `[x, y, rayon]` (D2). */
export function paintCracked(ctx: CanvasRenderingContext2D, img: ImageData, p: Pane, c: Cracks, radius: number, hits: [number, number, number][] = []) {
  paintFrost(ctx, img, p, 9)
  const d = img.data, { w, h } = p
  const on: number[] = []
  for (let k = 0, n = w * h; k < n; k++) {
    if (c.crk[k] < 0) continue
    let hit = radius >= 0 && c.crk[k] <= radius
    if (!hit && hits.length) { const x = k % w, y = (k / w) | 0; for (const q of hits) if ((x - q[0]) ** 2 + (y - q[1]) ** 2 < q[2] * q[2]) { hit = true; break } }
    if (hit) on.push(k)
  }
  for (const k of on) { const j = (k + w + 1) * 4; if (j < d.length) { d[j] = 255; d[j + 1] = 255; d[j + 2] = 255; d[j + 3] = 235 } } // reflet blanc sous la fissure
  for (const k of on) { const i = k * 4; d[i] = 20; d[i + 1] = 62; d[i + 2] = 92; d[i + 3] = 250 }
  for (const q of hits) {
    if (q[2] > 100) continue
    for (let s = 0; s < 7; s++) { // étoile d'impact
      const an = (s / 7) * Math.PI * 2 + q[0] * 0.1, len = 4 + ((q[1] * 7 + s * 13) % 9)
      for (let r = 1; r < len; r++) {
        const x = Math.round(q[0] + Math.cos(an) * r), y = Math.round(q[1] + Math.sin(an) * r)
        if (x < 0 || y < 0 || x >= w || y >= h) break
        const i = (y * w + x) * 4; d[i] = 20; d[i + 1] = 62; d[i + 2] = 92; d[i + 3] = 250
      }
    }
  }
  ctx.putImageData(img, 0, 0)
}

export interface Shard {
  cv: HTMLCanvasElement
  x: number; y: number; w: number; h: number
  vx: number; vy: number; g: number; r: number; vr: number
  delay: number
}

/** Découpe la vitre (déjà dessinée dans `img`) en éclats, un par cellule. Les bords des éclats sont blancs. */
export function makeShards(img: ImageData, c: Cracks, w: number, h: number, mode: 'radial' | 'fall', cx: number, cy: number): Shard[] {
  const d = img.data, box: [number, number, number, number][] = []
  for (let i = 0; i < c.n; i++) box.push([w, h, 0, 0])
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = box[c.cell[y * w + x]]
    if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y
  }
  const out: Shard[] = []
  box.forEach((b, i) => {
    const sw = b[2] - b[0] + 1, sh = b[3] - b[1] + 1
    if (sw < 1 || sh < 1) return
    const cv = document.createElement('canvas')
    cv.width = sw; cv.height = sh
    const cx2 = cv.getContext('2d')!, im = cx2.createImageData(sw, sh)
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      const k = (y + b[1]) * w + x + b[0]
      if (c.cell[k] !== i) continue
      const s = k * 4, o = (y * sw + x) * 4
      const ed = d[s] < 60 || x === 0 || y === 0 || x === sw - 1 || y === sh - 1 || c.cell[k - 1] !== i || c.cell[k - w] !== i
      im.data[o] = ed ? 255 : Math.min(255, d[s] + 20)
      im.data[o + 1] = ed ? 255 : Math.min(255, d[s + 1] + 16)
      im.data[o + 2] = 255
      im.data[o + 3] = ed ? 255 : Math.max(d[s + 3], 150)
    }
    cx2.putImageData(im, 0, 0)
    const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2
    if (mode === 'radial') {
      const dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1, v = (2.2 + Math.random() * 2) * (1 - Math.min(0.6, L / 400))
      out.push({ cv, x: b[0], y: b[1], w: sw, h: sh, vx: (dx / L) * v, vy: (dy / L) * v - 1.2, g: 0.16, r: 0, vr: (Math.random() - 0.5) * 0.24, delay: ((L / 90) * 3) | 0 })
    } else {
      out.push({ cv, x: b[0], y: b[1], w: sw, h: sh, vx: (Math.random() - 0.5) * 0.6, vy: 0, g: 0.12 + Math.random() * 0.05, r: 0, vr: (Math.random() - 0.5) * 0.06, delay: (((h - my) / h) * 14 + Math.random() * 8) | 0 })
    }
  })
  return out
}

/** Avance et dessine les éclats d'une image ; renvoie le nombre d'éclats encore visibles. `onLand` : un éclat touche le bas. */
export function stepShards(ctx: CanvasRenderingContext2D, shards: Shard[], h: number, onLand?: () => void): number {
  ctx.imageSmoothingEnabled = false
  let alive = 0
  for (const s of shards) {
    if (s.delay > 0) { s.delay--; ctx.drawImage(s.cv, s.x, s.y); alive++; continue }
    s.vy += s.g; s.x += s.vx; s.y += s.vy; s.r += s.vr
    if (s.y > h + 40) continue
    if (onLand && s.y + s.h > h - 6) { onLand(); onLand = undefined }
    alive++
    ctx.save(); ctx.translate(s.x + s.w / 2, s.y + s.h / 2); ctx.rotate(s.r); ctx.drawImage(s.cv, -s.w / 2, -s.h / 2); ctx.restore()
  }
  return alive
}
