// Décor et grappes de « La vendange de Barza » : pixel art en aplats (2 à 3 teintes, contour sombre comme les sprites),
// sans dégradé ni reflet. Les SVG sont fabriqués ici puis injectés avec {@html} (contenu 100 % interne).
const px = (rows: string[], pal: Record<string, string>, x0 = 0, y0 = 0, u = 1): string => {
  let o = ''
  rows.forEach((r, y) => {
    let x = 0
    while (x < r.length) {
      const c = r[x]
      if (c === '.') { x++; continue }
      let n = 1
      while (r[x + n] === c) n++
      o += `<rect x="${(x0 + x) * u}" y="${(y0 + y) * u}" width="${n * u}" height="${u}" fill="${pal[c]}"/>`
      x += n
    }
  })
  return o
}

export type Variete = 'p' | 'r' | 'g'
const GR: Record<Variete, Record<string, string>> = {
  p: { b: '#9a5bb0', s: '#6b2d7a', a: '#b06fc4' },
  r: { b: '#c9566f', s: '#8a2f4c', a: '#dc7a8f' },
  g: { b: '#7fbf5a', s: '#4f8a3a', a: '#9fd07a' },
}
const BERRY = ['.ss.', 'sbbs', 'sbbs', '.ss.']
const LEAF = ['..ooo.', '.oLLmo', 'oLLLmo', '.oLmo.', '..oo..']

/** Une grappe (15 × 21 pixels, grossie ×4). `i` varie les baies claires d'une grappe à l'autre. */
export function cluster(h: Variete, i: number): string {
  const W = 15
  const H = 18
  const g: string[][] = Array.from({ length: H }, () => Array<string>(W).fill('.'))
  const rows: [number, number[]][] = [[14, [5]], [11, [3, 7]], [8, [2, 5, 8]], [5, [1, 4, 7, 10]]]
  let k = 0
  for (const [y, xs] of rows) {
    for (const x of xs) {
      const alt = (k + i) % 3 === 0
      k++
      BERRY.forEach((r, dy) => [...r].forEach((c, dx) => { if (c !== '.') g[y + dy][x + dx] = c === 'b' && alt ? 'a' : c }))
    }
  }
  const f = g.map((r) => r.slice())
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] && g[y + dy][x + dx] !== '.')) f[y][x] = 'o'
    }
  }
  const pal = { ...GR[h], o: '#24160f', L: '#7fbf5a', m: '#4f8a3a', t: '#8a5a3a' }
  const stem = Array<string>(7).fill('.....oto.......')
  return `<svg class="cl" viewBox="0 0 ${W} ${H + 3}" width="${W * 4}" height="${(H + 3) * 4}" shape-rendering="crispEdges" aria-hidden="true">${px(stem, pal)}${px(f.map((r) => r.join('')), pal, 0, 3)}${px(LEAF, pal, 7, 1)}</svg>`
}

/** Treille au coucher du soleil : ciel en bandes tramées, collines en paliers, poutre à frise brodée, feuilles, lucioles. */
export function sceneArt(): string {
  const U = 6
  const sky: [string, number][] = [['#1b1210', 0], ['#2a1a15', 50], ['#3d2420', 84], ['#5a3027', 112], ['#7a4030', 138], ['#a05a38', 160], ['#c97a42', 176], ['#e0a05a', 188]]
  let o = ''
  sky.forEach(([c, y], i) => {
    const y2 = i < sky.length - 1 ? sky[i + 1][1] : 220
    o += `<rect x="0" y="${y}" width="360" height="${y2 - y}" fill="${c}"/>`
    if (i < sky.length - 1) for (let x = (i % 2) * U; x < 360; x += 2 * U) o += `<rect x="${x}" y="${y2 - U}" width="${U}" height="${U}" fill="${sky[i + 1][0]}"/>`
  })
  const disc = (cx: number, cy: number, r: number, c: string) => {
    let d = ''
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.round(Math.sqrt(r * r + 0.5 - dy * dy))
      d += `<rect x="${(cx - hw) * U}" y="${(cy + dy) * U}" width="${(2 * hw + 1) * U}" height="${U}" fill="${c}"/>`
    }
    return d
  }
  o += disc(49, 29, 6, '#d98a4c') + disc(49, 29, 4, '#ffd488')
  const hill = (base: number, amp: number, ph: number, c: string, top: string) => {
    let d = ''
    for (let x = 0; x < 360; x += U) {
      const y = Math.round((base + amp * Math.sin(x / 58 + ph)) / U) * U
      d += `<rect x="${x}" y="${y}" width="${U}" height="${320 - y}" fill="${c}"/><rect x="${x}" y="${y}" width="${U}" height="${U}" fill="${top}"/>`
    }
    return d
  }
  o += hill(214, 10, 0, '#5a3326', '#6e4030') + hill(248, 10, 2, '#3a2219', '#4a2d22') + hill(284, 6, 4, '#241510', '#2f1c15')
  for (const [x, y] of [[40, 262], [88, 268], [150, 258], [210, 270], [268, 262], [320, 268], [22, 294], [120, 298], [200, 300], [290, 296]]) o += `<rect x="${x}" y="${y}" width="18" height="${U / 2}" fill="#33492c"/>`
  o += '<rect x="0" y="0" width="360" height="24" fill="#6a4328"/><rect x="0" y="18" width="360" height="6" fill="#4b2f20"/><rect x="0" y="6" width="360" height="8" fill="url(#vd-fr)"/><rect x="0" y="24" width="360" height="3" fill="#000" opacity=".35"/>'
  for (const x of [4, 347]) o += `<rect x="${x}" y="27" width="9" height="270" fill="#5a3a26"/><rect x="${x + 6}" y="27" width="3" height="270" fill="#3f281a"/>`
  const leafPal = { o: '#24160f', L: '#7fbf5a', m: '#4f8a3a' }
  for (const [x, m] of [[24, 0], [100, 1], [236, 0], [322, 1], [170, 1]]) {
    const u = 4
    const ln = 12 + m * 8
    o += `<rect x="${x}" y="27" width="3" height="${ln}" fill="#4b3a22"/><g transform="translate(${m ? x + 3 - 6 * u : x},${27 + ln - 4})">${px(m ? LEAF.map((r) => [...r].reverse().join('')) : LEAF, leafPal, 0, 0, u)}</g>`
  }
  o += [[52, 196], [120, 172], [212, 200], [300, 188], [160, 270], [318, 300], [24, 320]].map(([x, y], i) => `<rect class="ff" x="${x}" y="${y}" width="3" height="3" fill="#ffd488" style="animation-delay:${-i * 1.1}s"/>`).join('')
  return `<svg class="scene" viewBox="0 0 360 320" preserveAspectRatio="xMidYMin slice" shape-rendering="crispEdges" aria-hidden="true"><defs><pattern id="vd-fr" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="6" height="8" fill="#ef6a5c"/><rect x="6" width="6" height="8" fill="#e9b872"/></pattern></defs>${o}</svg>`
}

/** Emplacement des 5 grappes : [x en %, y en px, variété, inclinaison]. */
export const GRAPPES: [number, number, Variete, number][] = [[17, 40, 'p', -2], [50, 28, 'r', 1.5], [83, 40, 'g', -1.5], [32, 170, 'g', 2], [68, 166, 'p', -2]]
