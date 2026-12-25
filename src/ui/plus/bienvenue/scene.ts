// Scène « Bienvenue dans Plus » dessinée dans un canvas : œuf de papier violet, lumière, explosion, confettis, nuages.
// Tout dépend d'une seule horloge `t` (secondes) ; le déroulé (images de Barza, hauteurs, instants) est dans deroule.ts.
import { confetti, eclat, etoile, hasard, trait } from '../../celebration/objectif/papier'
import { borne, doux, freine, hauteurA, imageA, melange as mel, T, type Segments } from './deroule'

type Ctx = CanvasRenderingContext2D
type V3 = [number, number, number]
const { PI, sin, cos, min, max, exp, abs, hypot } = Math

/* ---------- l'œuf ---------- */
const N = 7
const PROFIL: [number, number][] = [[1.28, 0.62], [0.55, 1.13], [-0.38, 1.32], [-1.2, 0.86]]
const SOMMETS: V3[] = [[0, 1.86, 0]]
PROFIL.forEach(([y, r], k) => { for (let i = 0; i < N; i++) { const a = ((i + (k % 2) / 2) / N) * 2 * PI; SOMMETS.push([sin(a) * r, y + 0.07 * (hasard(k * 9 + i) - 0.5), cos(a) * r]) } })
SOMMETS.push([0, -1.62, 0])
const FACES: [number, number, number][] = []
for (let i = 0; i < N; i++) {
  const j = (i + 1) % N
  FACES.push([0, 1 + i, 1 + j])
  for (let k = 0; k < 3; k++) {
    const [a, b, c, d] = [1 + k * N + i, 1 + k * N + j, 1 + (k + 1) * N + i, 1 + (k + 1) * N + j]
    if (k % 2 === 0) FACES.push([a, c, b], [b, c, d])
    else FACES.push([a, d, b], [a, c, d])
  }
  FACES.push([1 + 3 * N + i, 1 + 4 * N, 1 + 3 * N + j])
}
const rot = ([x, y, z]: V3, ax: number, ay: number, az: number): V3 => {
  const [x1, z1] = [x * cos(ay) + z * sin(ay), z * cos(ay) - x * sin(ay)]
  const [y2, z2] = [y * cos(ax) - z1 * sin(ax), y * sin(ax) + z1 * cos(ax)]
  return [x1 * cos(az) - y2 * sin(az), x1 * sin(az) + y2 * cos(az), z2]
}
const L: V3 = [-0.46, 0.6, 0.65]
const teinte = (k: number, chaud: number) => {
  const [a, b] = [[70, 38, 138], [196, 164, 248]]
  const o = [255, 205, 96]
  return `rgb(${a.map((x, i) => Math.round(mel(mel(x, b[i], k), o[i], chaud))).join()})`
}
function facettes(ctx: Ctx, v: Vue, cx: number, cy: number) {
  const { t, u } = v
  const dt = t - T.boum
  if (dt > 1.7) return
  const force = borne((t - T.fend) / (T.boum - T.fend))
  const ay = 0.5 + t * 0.35 + force ** 2 * 1.4
  const az = dt < 0 ? 0.05 * sin(t * 2.2) + 0.05 * force * sin(t * 47) : 0
  const ecart = dt < 0 ? 0.02 + 0.2 * force ** 2.2 : 0
  const liste = FACES.map((f, n) => {
    const pts = f.map((i) => SOMMETS[i])
    const c: V3 = [0, 1, 2].map((k) => (pts[0][k] + pts[1][k] + pts[2][k]) / 3) as V3
    const l = hypot(c[0], c[1] * 0.8, c[2])
    const dir: V3 = [c[0] / l, (c[1] * 0.8) / l, c[2] / l]
    const vol = dt > 0 ? (3.4 + 5.6 * hasard(n)) * (1 - exp(-dt * 3.4)) : 0
    const q = dt > 0 ? [dt * (5 + 7 * hasard(n + 40)), dt * (4 + 8 * hasard(n + 80))] : [0, 0]
    const place = rot([c[0] + dir[0] * (ecart + vol), c[1] + dir[1] * (ecart + vol), c[2] + dir[2] * (ecart + vol)], 0.12, ay, az)
    if (dt > 0) { const e = 1 + 1.1 * freine(dt / 0.5); place[0] *= e; place[1] = place[1] * e - 2.2 * dt * dt; place[2] *= 0.45 }
    const s = pts.map((p) => {
      let r: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]
      if (dt > 0) r = rot(r, q[0], q[1], 0)
      r = rot(r, 0.12, ay, az)
      return [place[0] + r[0], place[1] + r[1], place[2] + r[2]] as V3
    })
    return { s, z: place[2], n }
  }).sort((a, b) => a.z - b.z)
  ctx.lineJoin = 'round'
  for (const { s } of liste) {
    if (dt > 0.16 && hypot((s[0][0] + s[1][0] + s[2][0]) / 3, (s[0][1] + s[1][1] + s[2][1]) / 3) < 2.3) continue // rien devant son visage
    const [a, b, c] = s
    const p: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    const m: V3 = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
    const l = hypot(...m) || 1
    const face = m[2] > 0
    if (dt < 0 && !face) continue
    const k = max(0, ((m[0] * L[0] + m[1] * L[1] + m[2] * L[2]) * (face ? 1 : -1)) / l)
    const chaud = dt < 0 ? 0.8 * force ** 2.6 : face ? 0 : 0.75
    const pr = (w: V3) => { const e = 10 / max(1.5, 10 - w[2]); return [cx + w[0] * u * e, cy - w[1] * u * e] }
    ctx.globalAlpha = dt > 0 ? 1 - doux((dt - 0.9) / 0.8) : 1
    ctx.beginPath()
    s.forEach((w, i) => { const [x, y] = pr(w); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) })
    ctx.closePath()
    ctx.fillStyle = teinte(k ** 0.9, chaud)
    ctx.fill()
    if (dt < 0) {
      // la lumière passe par les plis
      ctx.lineWidth = 0.7 + force ** 2 * 3.4 * (0.75 + 0.25 * sin(t * 38))
      ctx.strokeStyle = force > 0.02 ? `rgba(255,${Math.round(mel(214, 240, force))},${Math.round(mel(120, 190, force))},${0.25 + 0.75 * force})` : 'rgba(226,208,255,.35)'
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}

/* ---------- la lumière ---------- */
interface Vue { l: number; h: number; u: number; t: number; sol: number; cx: number; cy: number }
function halo(ctx: Ctx, x: number, y: number, r: number, c: string, o: number) {
  if (o <= 0.004 || r <= 0) return
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${c},${o})`); g.addColorStop(0.4, `rgba(${c},${o * 0.38})`); g.addColorStop(1, `rgba(${c},0)`)
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function ciel(ctx: Ctx, v: Vue) {
  const jour = freine((v.t - T.boum) / 0.5)
  const c = (a: number[], b: number[]) => `rgb(${a.map((x, i) => Math.round(mel(x, b[i], jour))).join()})`
  const g = ctx.createLinearGradient(0, 0, 0, v.h * 0.75)
  g.addColorStop(0, c([24, 14, 58], [52, 28, 116])); g.addColorStop(1, c([48, 28, 104], [142, 96, 224]))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, v.l, v.h)
  for (let i = 0; i < 46; i++) {
    const [x, y] = [hasard(i) * v.l, hasard(i + 60) * v.h * 0.95]
    ctx.globalAlpha = (0.25 + 0.55 * hasard(i + 9)) * (0.6 + 0.4 * sin(v.t * (1 + 2 * hasard(i + 5)) + i))
    ctx.fillStyle = i % 4 ? '#e6d9ff' : '#ffe2a0'
    const r = 0.7 + 1.3 * hasard(i + 30)
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 1.6); ctx.lineTo(x - r, y); ctx.fill()
  }
  ctx.globalAlpha = 1
}
function rayons(ctx: Ctx, v: Vue) {
  const avant = v.t < T.boum
  const f = avant ? borne((v.t - 0.8) / (T.boum - 0.8)) ** 2 * 0.75 : 0.62 + 0.75 * exp(-(v.t - T.boum) * 2.2)
  if (f <= 0) return
  const R = v.h * (avant ? 0.16 + 0.42 * f : 0.95)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const [n, tour, part, o] of [[11, 0.13, 0.42, 0.55], [7, -0.09, 0.4, 0.4]]) {
    const g = ctx.createRadialGradient(v.cx, v.cy, 0, v.cx, v.cy, R)
    const a = min(0.95, o * f)
    g.addColorStop(0, `rgba(255,196,84,${a})`); g.addColorStop(0.35, `rgba(255,170,90,${a * 0.5})`); g.addColorStop(1, 'rgba(255,150,120,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    for (let i = 0; i < n; i++) {
      const w = (i / n) * 2 * PI + v.t * tour * 2 + hasard(i + n) * 0.3
      const d = (PI / n) * part * (0.6 + 0.8 * hasard(i + n * 3))
      ctx.moveTo(v.cx, v.cy); ctx.lineTo(v.cx + cos(w - d) * R, v.cy + sin(w - d) * R); ctx.lineTo(v.cx + cos(w + d) * R, v.cy + sin(w + d) * R); ctx.closePath()
    }
    ctx.fill()
  }
  halo(ctx, v.cx, v.cy, v.u * (avant ? 2.4 + 2.2 * f : 4.8), '255,190,90', avant ? f : 0.62)
  ctx.restore()
}
/** Avant l'explosion, la lumière est aspirée vers l'œuf. */
function aspire(ctx: Ctx, v: Vue) {
  if (v.t < 0.35 || v.t > T.boum) return
  for (let i = 0; i < 44; i++) {
    const nait = 0.35 + hasard(i) * 1.15
    const k = (v.t - nait) / 0.62
    if (k <= 0 || k >= 1) continue
    const a = hasard(i + 50) * 2 * PI + k * 0.7
    const d = (r: number, w: number) => [v.cx + cos(w) * r, v.cy + sin(w) * r * 1.15] as const
    const r = v.u * mel(5.4, 1.3, k * k)
    trait(ctx, [d(r + v.u * (0.25 + 0.9 * k), a - 0.12), d(r + v.u * 0.3 * k, a - 0.05), d(r, a)], v.u * 0.07, i % 3 ? `rgba(255,214,120,${sin(PI * k)})` : `rgba(206,178,255,${sin(PI * k)})`, 0.7)
  }
}
const EOR = ['#ffd45a', '#ffb23c', '#fff0b0', '#c8a8f8', '#9a6cf0', '#e8544a']
function choc(ctx: Ctx, v: Vue) {
  const dt = v.t - T.boum
  if (dt < 0 || dt > 2) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const onde = (k: number, c: string, o: number, ep: number) => {
    if (k <= 0 || k >= 1) return
    const r = v.u * (0.8 + 9 * freine(k))
    const g = ctx.createRadialGradient(v.cx, v.cy, 0, v.cx, v.cy, r)
    const d = max(0, 1 - (ep * v.u * (1.2 - k)) / r)
    g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(d, `rgba(${c},0)`); g.addColorStop(d + (1 - d) * 0.75, `rgba(${c},${o * (1 - k) ** 1.2})`); g.addColorStop(1, `rgba(${c},0)`)
    ctx.fillStyle = g
    ctx.fillRect(v.cx - r, v.cy - r, 2 * r, 2 * r)
  }
  onde(dt / 0.7, '255,214,120', 0.95, 1.7); onde((dt - 0.1) / 0.8, '186,140,255', 0.9, 1.3)
  ctx.restore()
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * 2 * PI + hasard(i) * 0.4
    const vie = 0.9 + hasard(i + 5) * 0.9
    const k = dt / vie
    if (k >= 1) continue
    const r = v.u * (0.7 + (2.2 + hasard(i + 9) * 6.5) * (1 - exp(-dt * 3.6)))
    const [x, y] = [v.cx + cos(a) * r, v.cy + sin(a) * r + 60 * dt * dt]
    const s = v.u * (0.09 + hasard(i + 3) * 0.13) * (1 - k ** 3)
    if (dt < 0.42 && i % 2) trait(ctx, [[v.cx + cos(a) * r * 0.62, v.cy + sin(a) * r * 0.62], [v.cx + cos(a) * r * 0.85, v.cy + sin(a) * r * 0.85], [x, y]], v.u * 0.09, `rgba(255,236,170,${0.9 * (1 - dt / 0.42)})`, 0.8)
    if (i % 4 === 0) etoile(ctx, x, y, s * 1.9, dt * 4 + i, dt * 6 + i, dt * 5 + i)
    else eclat(ctx, x, y, s * 1.2, dt * 11 + i, EOR[i % 6])
  }
}
function eclair(ctx: Ctx, v: Vue) {
  const dt = v.t - T.boum
  if (dt < -0.05 || dt > 0.6) return
  const k = dt < 0 ? 1 + dt / 0.05 : (1 - borne((dt - 0.13) / 0.34)) ** 1.8
  ctx.fillStyle = `rgba(255,250,232,${min(1, k * 1.05)})`
  ctx.fillRect(0, 0, v.l, v.h)
}
/** Étoiles de papier qui restent suspendues autour de lui. */
const ETOILES = [[0.1, 0.2, 0.3], [0.9, 0.15, 0.36], [0.07, 0.47, 0.2], [0.94, 0.4, 0.22], [0.24, 0.085, 0.17], [0.72, 0.07, 0.2], [0.87, 0.545, 0.16]]
function etoiles(ctx: Ctx, v: Vue) {
  const dt = v.t - T.boum
  if (dt < 0) return
  ETOILES.forEach(([x, y, r], i) => {
    const k = 1 - exp(-dt * (2.4 + hasard(i)))
    const [a, b] = [mel(v.cx, x * v.l, k), mel(v.cy, y * v.h, k) + 5 * sin(v.t * 1.4 + i * 2)]
    halo(ctx, a, b, r * v.u * 2.6, '255,206,100', 0.35)
    etoile(ctx, a, b, r * v.u * min(1, dt * 5), 0.15 * sin(v.t + i), 0.5 * sin(v.t * 1.1 + i) + 9 * (1 - k), 0.2 * sin(v.t * 0.7 + i) + 7 * (1 - k))
  })
}
const GERBES: [number, number, number, string, string][] = [[0.15, 0.3, 1.5, '#ffd45a', '#ff8f5a'], [0.86, 0.26, 1.6, '#e2ccff', '#ffd45a'], [0.3, 0.12, 1.25, '#ff8f7a', '#fff0b0'], [0.76, 0.42, 1.2, '#ffd45a', '#c8a8f8'], [0.52, 0.07, 1.35, '#fff0b0', '#ff8f5a']]
function gerbes(ctx: Ctx, v: Vue) {
  const dt = v.t - T.sol
  if (dt < 0) return
  for (let n = 0; n < 3; n++) {
    const q = dt / 0.42 - n
    if (q < 0) continue
    const rang = Math.floor(q / 3) * 3 + n
    const k = (q % 3) / 2.1
    if (k >= 1) continue
    const [x, y, r, c1, c2] = GERBES[rang % 5]
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * PI
      const lon = r * v.u * (i % 2 ? 0.62 : 1)
      const [f, p] = [lon * freine(k * 1.15), lon * freine(borne(k * 1.15 - 0.2) * 1.05)]
      const P = (d: number): [number, number] => [x * v.l + cos(a) * d, y * v.h + sin(a) * d + 14 * k * k]
      trait(ctx, [P(p), P((p + f) / 2), P(f)], v.u * 0.11 * (1 - k * 0.5), i % 2 ? c2 : c1, 0.75)
    }
  }
}
const PAPIERS: [V3, V3][] = [[[255, 220, 110], [226, 148, 24]], [[206, 178, 255], [122, 78, 204]], [[240, 96, 84], [172, 46, 42]], [[255, 250, 236], [214, 200, 232]], [[255, 172, 96], [214, 104, 34]]]
function confettis(ctx: Ctx, v: Vue, devant: boolean) {
  const dt = v.t - T.boum - 0.15
  if (dt < 0) return
  for (let i = devant ? 1 : 0; i < 96; i += 2) {
    const vit = v.h * (0.075 + 0.07 * hasard(i + 2)) * (devant ? 1.35 : 1)
    const air = 1 - exp(-dt * 2.6)
    // soufflés vers le haut par l'explosion, puis pluie sans fin
    const y0 = v.cy - (hasard(i) * 1.25 - 0.45) * v.h * air
    const [haut, bas] = [-30, v.sol + v.u * 0.3]
    let y = y0 + vit * dt
    if (y > haut) y = haut + ((y - haut) % (bas - haut))
    const x = mel(v.cx, hasard(i + 11) * v.l * 1.1 - v.l * 0.05, air) + sin(dt * 2.2 + i) * 10
    if (devant && abs(x - v.cx) < v.u * 1.5 && y > v.cy - v.u * 2.8) continue // jamais devant lui
    const [a, b] = PAPIERS[i % 5]
    ctx.globalAlpha = min(1, dt * 6) * borne((bas - y) / 40)
    confetti(ctx, x, y, v.u * (devant ? 0.17 : 0.11) * (0.8 + 0.5 * hasard(i + 3)), dt * (3 + 4 * hasard(i + 4)) + i, dt * (2 + 3 * hasard(i + 5)), dt * 1.4 + i, a, b)
  }
  ctx.globalAlpha = 1
}

/* ---------- l'image entière ---------- */
export interface Images {
  segments: Segments
  /** Image décodée de Barza, ou la dernière disponible. */
  barza: (i: number) => ImageBitmap | undefined
  bancs: ImageBitmap[]
  pieds: readonly number[]
}
/** Hauteur du sol de nuages (fraction de l'écran), une fois posé. */
const SOL = 0.6
export function dessiner(ctx: Ctx, l: number, h: number, t: number, im: Images) {
  const u0 = min(l * 0.15, h * 0.07)
  const u = u0 * (t < T.boum ? 1 : 1 + 0.07 * doux((t - T.recoit) / 0.6) - 0.05 * exp(-abs(t - T.boum) * 4))
  const ht = hauteurA(t)
  const sol = h * SOL
  const centre = sol - (1.15 + 2.6) * u0
  const cx = l / 2
  const dt = t - T.boum
  const cy = t < T.boum ? centre + 4 * sin(t * 2) : sol - (ht + 2.6) * u
  const v: Vue = { l, h, u, t, sol, cx, cy: dt > 0 ? mel(centre, cy, doux(dt / 0.8) * 0.85) : cy }
  ctx.save()
  const s1 = t > T.fend && dt < 0 ? 3.2 * borne((t - T.fend) / 1.4) ** 2 : dt > 0 ? 13 * exp(-dt * 6) : 0
  const s2 = t > T.sol ? 5 * exp(-(t - T.sol) * 9) : 0
  if (s1 + s2 > 0.05) ctx.translate(s1 * sin(t * 83), s1 * cos(t * 71) + s2 * sin((t - T.sol) * 60))
  ctx.save(); ctx.scale(1.08, 1.08); ctx.translate(-l * 0.037, -h * 0.037); ciel(ctx, v); ctx.restore()
  rayons(ctx, v)
  etoiles(ctx, v)
  gerbes(ctx, v)
  confettis(ctx, v, false)
  // les nuages montent à sa rencontre
  const monte = 1 - freine((t - T.gloire - 0.25) / 0.95)
  const banc = (n: number, y: number, larg: number, o = 1) => {
    const b = im.bancs[n]
    const H = (larg * b.height) / b.width
    ctx.globalAlpha = o
    ctx.drawImage(b, l / 2 - larg / 2, y - H * 0.5 + monte * h * 0.62, larg, H)
    ctx.globalAlpha = 1
  }
  const L0 = max(l * 1.25, h * 0.55)
  if (monte < 1) banc(0, sol - u * 0.32, L0)
  if (dt < 0) {
    const k = 1 + 0.018 * sin(t * 3.4) + 0.05 * borne((t - T.fend) / 1.3) - 0.24 * doux((t - T.boum + 0.13) / 0.12)
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k * (1 + 0.02 * sin(t * 3.4))); ctx.translate(-cx, -cy)
    halo(ctx, cx, cy, u * 3.6, '176,132,255', 0.55)
    halo(ctx, cx, cy, u * 2.1, '255,222,130', borne((t - T.fend) / 1.2))
    facettes(ctx, v, cx, cy)
    ctx.restore()
    aspire(ctx, v)
  } else {
    choc(ctx, v)
    if (t > T.recoit) { // son ombre sur le papier
      const k = 1 / (1 + ht * 0.9)
      ctx.save(); ctx.translate(cx, sol + 2); ctx.scale(1, 0.17)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, u * 1.5 * k)
      g.addColorStop(0, `rgba(66,40,110,${0.42 * k})`); g.addColorStop(1, 'rgba(66,40,110,0)')
      ctx.fillStyle = g; ctx.fillRect(-u * 2, -u * 2, u * 4, u * 4); ctx.restore()
    }
    const f = im.barza(imageA(im.segments, t))
    if (f) {
      const c = 8 * u * mel(0.72, 1, freine(dt / 0.35))
      // cadre de 8 unités ; près du sol, ce sont ses pieds (mesurés sur chaque image) qui touchent les nuages
      const pieds = t < T.recoit ? 2.45 : mel(im.pieds[imageA(im.segments, t)], 2.45, borne(ht / 0.5))
      ctx.drawImage(f, cx - c / 2, sol - (ht + pieds) * u - c / 2, c, c)
    }
    facettes(ctx, v, cx, centre)
    if (t > T.sol) { // bouffées de papier à l'arrivée
      const q = (t - T.sol) / 0.6
      if (q < 1) for (let i = 0; i < 16; i++) eclat(ctx, cx + (i % 2 ? 1 : -1) * u * (0.6 + 2.4 * hasard(i) * freine(q)), sol - u * (0.1 + 0.9 * hasard(i + 9) * sin(PI * q)), u * 0.16 * (1 - q), i + q * 5, '#fffaf0')
    }
  }
  confettis(ctx, v, true)
  if (monte < 1) {
    banc(1, sol + u * 0.75, L0)
    const y = sol + u * 0.8 + monte * h * 0.62
    const g = ctx.createLinearGradient(0, y - u * 0.55, 0, y + u * 0.35)
    g.addColorStop(0, 'rgba(248,243,232,0)'); g.addColorStop(1, '#f8f3e8')
    ctx.fillStyle = g
    ctx.fillRect(-20, y - u * 0.55, l + 40, h)
  }
  ctx.restore()
  eclair(ctx, v)
}
