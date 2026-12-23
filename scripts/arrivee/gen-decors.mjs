// Fabrique les 4 décors des pages d'arrivée en papier plié (SVG à facettes), à la place des anciens PNG pixel art.
// Usage : node scripts/arrivee/gen-decors.mjs  → écrit dans src/assets/arrivee/
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../src/assets/arrivee')
const n = (v) => +v.toFixed(2)
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="${fill}"${extra}/>`
const svg = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">${defs}${body}</svg>\n`
const grad = (id, stops) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`

// Petit générateur pseudo-aléatoire déterministe : le même décor à chaque exécution.
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)

/** Nuage plié : une rangée de bosses en losanges, trois tons (clair en haut à gauche, ombre en bas à droite). */
function nuage(x, y, w, h, [hi, mid, lo]) {
  const k = Math.max(3, Math.min(4, Math.round(w / (h * 1.8))))
  const step = w / k
  let o = ''
  for (let i = 0; i < k; i++) {
    const cx = x + step * (i + 0.5)
    const top = y - h * (0.55 + 0.45 * Math.sin((i + 0.5) * (Math.PI / k)))
    const mid2 = (top + y) / 2
    o += poly([[cx - step * 0.8, y], [cx, top], [cx - step * 0.1, y]], hi)
    o += poly([[cx, top], [cx + step * 0.8, y], [cx - step * 0.1, y]], mid)
    o += poly([[cx - step * 0.35, mid2], [cx + step * 0.35, mid2 + h * 0.1], [cx, y]], lo, ' opacity=".45"')
  }
  o += poly([[x, y], [x + w, y], [x + w - step * 0.5, y + h * 0.28], [x + step * 0.5, y + h * 0.28]], lo)
  return o
}

function altitude() {
  const W = 120, H = 520, r = rng(7)
  let o = `<rect width="${W}" height="${H}" fill="url(#ciel)"/>`
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = r() * 150, s = 0.5 + r() * 0.9
    o += poly([[x, y - s], [x + s, y], [x, y + s], [x - s, y]], '#f4ecd0', ` opacity="${n(0.5 + r() * 0.5)}"`)
  }
  // Lune : octogone à facettes.
  const mx = 22, my = 74, R = 7
  const oct = Array.from({ length: 8 }, (_, i) => [mx + R * Math.cos(i * Math.PI / 4 + Math.PI / 8), my + R * Math.sin(i * Math.PI / 4 + Math.PI / 8)])
  o += poly(oct, '#fbf3d6') + poly([oct[3], oct[4], oct[5], oct[6], oct[7]], '#e8dcb4')
  // Mer de nuages dorés.
  const or = ['#ffd98a', '#f0a64a', '#c9702d']
  for (let i = 0; i < 3; i++) o += nuage(-14 + i * 44, 168 + (i % 2) * 6, 58, 18, or)
  for (let i = 0; i < 3; i++) o += nuage(8 + i * 42, 188 + (i % 2) * 5, 56, 16, ['#f7bd66', '#e08a3c', '#a85a26'])
  // Nuages blancs dans le ciel.
  const bl = ['#ffffff', '#dfeaf8', '#a9c1e6']
  o += nuage(6, 252, 56, 14, bl) + nuage(70, 292, 50, 12, bl) + nuage(24, 350, 66, 15, bl) + nuage(-6, 398, 44, 10, bl)
  // Chișinău au loin : silhouettes de bâtiments en facettes.
  const base = 478
  const bat = (x, w, h, c1, c2) => poly([[x, base], [x, base - h], [x + w, base - h], [x + w, base]], c1) + poly([[x + w * 0.55, base], [x + w * 0.55, base - h], [x + w, base - h], [x + w, base]], c2)
  o += bat(6, 7, 14, '#7f93c4', '#6a7fb4') + bat(19, 6, 10, '#8a9dcb', '#7488ba') + bat(40, 14, 24, '#6f86bd', '#5c74ac')
  o += poly([[43, base - 24], [47, base - 33], [51, base - 24]], '#e6b04e') + poly([[47, base - 33], [51, base - 24], [47, base - 24]], '#c98c32')
  o += bat(80, 9, 16, '#7f93c4', '#6a7fb4') + bat(92, 8, 20, '#8a9dcb', '#7488ba') + bat(106, 8, 18, '#7f93c4', '#6a7fb4')
  // Collines et sol.
  o += poly([[0, 500], [0, 490], [24, 486], [50, 493], [80, 487], [120, 492], [120, 520], [0, 520]], '#5f9a4c')
  o += poly([[0, 494], [40, 484], [80, 492], [120, 486], [120, 520], [0, 520]], '#7fb064')
  o += poly([[0, 505], [30, 498], [62, 506], [96, 499], [120, 504], [120, 520], [0, 520]], '#3f7338')
  return svg(W, H, o, grad('ciel', [[0, '#1a1838'], [0.2, '#34397a'], [0.45, '#7a93c6'], [0.8, '#c3d6ea'], [1, '#efe6d2']]))
}

function nuagesAvant() {
  const W = 120, H = 700
  const bl = ['#ffffff', '#ece8e6', '#c5cfe4']
  let o = ''
  o += nuage(-8, 124, 50, 14, bl) + nuage(76, 236, 52, 14, bl) + nuage(2, 348, 72, 18, bl) + nuage(70, 466, 56, 13, bl) + nuage(-6, 586, 62, 16, bl)
  return svg(W, H, o)
}

function arene() {
  const W = 120, H = 128, r = rng(11)
  let o = `<rect width="${W}" height="${H}" fill="url(#soir)"/>`
  for (let i = 0; i < 30; i++) {
    const x = r() * W, y = r() * 46, s = 0.4 + r() * 0.7
    o += poly([[x, y - s], [x + s, y], [x, y + s], [x - s, y]], '#f1e6ff', ` opacity="${n(0.4 + r() * 0.6)}"`)
  }
  const mx = 22, my = 18, R = 7
  const oct = Array.from({ length: 8 }, (_, i) => [mx + R * Math.cos(i * Math.PI / 4 + Math.PI / 8), my + R * Math.sin(i * Math.PI / 4 + Math.PI / 8)])
  o += poly(oct, '#fff3d8') + poly([oct[3], oct[4], oct[5], oct[6], oct[7]], '#ecd6b8')
  o += nuage(78, 34, 30, 7, ['#9a76b8', '#7d5a9c', '#5e3f7e'])
  // Montagne pliée.
  o += poly([[0, 92], [30, 66], [54, 56], [82, 76], [104, 70], [120, 80], [120, 100], [0, 100]], '#3c1f48')
  o += poly([[54, 56], [82, 76], [60, 100], [38, 100]], '#2b1636')
  // Mur de pierre : rangées de briques à facettes.
  o += `<rect y="98" width="${W}" height="30" fill="#7a5266"/>`
  for (let row = 0; row < 4; row++) for (let i = -1; i < 7; i++) {
    const x = i * 20 + (row % 2) * 10, y = 100 + row * 7
    o += poly([[x + 1, y], [x + 19, y], [x + 19, y + 6], [x + 1, y + 6]], row % 2 ? '#b78a86' : '#a97a7c')
    o += poly([[x + 1, y + 3], [x + 19, y + 3], [x + 19, y + 6], [x + 1, y + 6]], '#8a6578')
  }
  // Deux torches : les flammes sont posées par la page (animées).
  o += poly([[17, 98], [18, 70], [22, 70], [23, 98]], '#4a2a3a') + poly([[97, 98], [98, 70], [102, 70], [103, 98]], '#4a2a3a')
  return svg(W, H, o, grad('soir', [[0, '#1d0f2e'], [0.45, '#5a2a52'], [0.8, '#b0545c'], [1, '#e8935a']]))
}

function buches() {
  const W = 64, H = 22
  const log = (x, y, w, h, c1, c2, c3) =>
    poly([[x, y + h / 2], [x + 3, y], [x + w - 3, y], [x + w, y + h / 2], [x + w - 3, y + h], [x + 3, y + h]], c1) +
    poly([[x + 3, y + h * 0.5], [x + w - 3, y + h * 0.5], [x + w, y + h / 2], [x + w - 3, y + h], [x + 3, y + h]], c2) +
    poly([[x, y + h / 2], [x + 3, y], [x + 3, y + h]], c3) +
    poly([[x + 3, y + h * 0.75], [x + w - 3, y + h * 0.75], [x + w - 3, y + h], [x + 3, y + h]], '#000', ' opacity=".22"')
  let o = ''
  o += log(2, 8, 42, 9, '#a2663a', '#7a4524', '#d79a62')
  o += log(20, 12, 42, 9, '#b0703f', '#84502a', '#e2a86e')
  o += log(12, 2, 40, 8, '#9a5e34', '#744022', '#cf925a')
  return svg(W, H, o)
}

const files = { 'altitude.svg': altitude(), 'nuages-avant.svg': nuagesAvant(), 'arene.svg': arene(), 'buches.svg': buches() }
for (const [f, c] of Object.entries(files)) writeFileSync(join(OUT, f), c)
console.log('ok', Object.keys(files).join(', '))
