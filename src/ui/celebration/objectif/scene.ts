// Dessin de la scène « Objectif atteint », image par image, sur un seul canvas : nuages, vent, flammèches, étoiles, Barza,
// puis la lumière de l'étoile (éclair, onde, rayons), les gerbes et les confettis. Voir deroule.ts pour l'horloge.
import { borne, cadreA, cheminA, doux, freine, imageA, lumiereA, MONTEE, pop, T, vitesseA, type Segments } from './deroule'
import { confetti, eclat, etoile, hasard, trait } from './papier'

export interface Images {
  segments: Segments
  /** Place de l'étoile tenue sur chaque image de Barza (fractions de l'image). */
  etoile: readonly (readonly [number, number])[]
  barza: (i: number) => CanvasImageSource | undefined
  nuages: readonly CanvasImageSource[]
}
type Ctx = CanvasRenderingContext2D
type Point = readonly [number, number]

/** Cadre des images de Barza, en unités du modèle 3D ; milieu de son corps, en fractions de l'image. */
const CADRE = { l: 6.4, h: 7.467, x: 0.445, y: 0.48 }
/** Distance parcourue par le décor pendant la montée, en pixels par seconde. */
const COURSE = 2300

/** Unité du dessin (pixels par unité du modèle 3D) selon l'écran. */
export const unite = (l: number, h: number) => Math.min(l * 0.16, h * 0.0725, 78)
/** Hauteur du milieu de Barza à l'écran (fraction). */
export const MILIEU = 0.425

interface Vue {
  l: number
  h: number
  u: number
  t: number
  /** Milieu de Barza à l'écran. */
  x: number
  y: number
  angle: number
  zoom: number
}

function vueA(l: number, h: number, t: number): Vue {
  const u = unite(l, h)
  const { dy, angle, zoom } = cadreA(t)
  // Il se décale à gauche pendant le vol : l'étoile et son éclat tiennent entiers dans l'écran.
  const pose = doux((t - T.prise - 0.1) / 0.5)
  const x = l / 2 - u * (0.35 * pose + (0.2 * doux((t - T.depart) / 0.3) + 0.75 * doux((t - T.prise + 0.6) / 0.55)) * (1 - pose))
  return { l, h, u, t, x, y: h * (MILIEU + dy), angle, zoom }
}
/** D'un point autour de Barza (en unités, repère incliné comme lui) à l'écran. */
function aEcran(v: Vue, x: number, y: number): Point {
  const [c, s, k] = [Math.cos(v.angle), Math.sin(v.angle), v.zoom * v.u]
  return [v.x + (x * c - y * s) * k, v.y + (x * s + y * c) * k]
}
function etoileTenue(v: Vue, images: Images, t = v.t): Point {
  const [ex, ey] = images.etoile[imageA(images.segments, t)]
  return aEcran(v, (ex - CADRE.x) * CADRE.l, (ey - CADRE.y) * CADRE.h)
}

/* ---------- la montée : sol, nuages, vent ---------- */

/** Ombre au sol et bouffées de poussière du départ : elles restent en bas quand il s'envole. */
function sol(ctx: Ctx, v: Vue, images: Images) {
  if (v.t > 1.1) return
  const repos = vueA(v.l, v.h, 0)
  const bas = repos.y + 2.33 * v.u + cheminA(v.t) * COURSE * 0.8
  const k = 1 - borne((v.t - T.depart) / 0.18)
  if (k > 0) {
    const r = v.u * 1.5 * (0.7 + 0.3 * k)
    ctx.save()
    ctx.translate(repos.x + 0.1 * v.u, bas)
    ctx.scale(1, 0.2)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, `rgba(74,66,96,${0.34 * k})`)
    g.addColorStop(0.55, `rgba(74,66,96,${0.17 * k})`)
    g.addColorStop(1, 'rgba(74,66,96,0)')
    ctx.fillStyle = g
    ctx.fillRect(-r, -r, 2 * r, 2 * r)
    ctx.restore()
  }
  const p = (v.t - T.depart + 0.03) / 0.5
  if (p <= 0 || p >= 1) return
  for (let i = 0; i < 12; i++) {
    const cote = i % 2 ? 1 : -1
    const loin = (0.6 + hasard(i) * 2) * v.u * freine(p)
    const taille = v.u * (1.3 + hasard(i + 20) * 1.1) * (0.45 + 0.55 * freine(p * 1.6))
    ctx.globalAlpha = 1 - doux((p - 0.45) / 0.5)
    const y = bas - hasard(i + 40) * 0.5 * v.u * freine(p) - taille * 0.25
    ctx.drawImage(images.nuages[i % images.nuages.length], repos.x + cote * loin - taille / 2, y - taille * 0.27, taille, taille * 0.54)
  }
  ctx.globalAlpha = 1
}

/** x (fraction), hauteur finale (fraction de l'écran), taille (unités), vitesse, transparence, image, devant */
const NUAGES: readonly (readonly [number, number, number, number, number, number, boolean])[] = [
  [0.12, 1.95, 3.6, 0.55, 0.75, 0, false], [0.92, 1.60, 3.0, 0.48, 0.65, 1, false], [0.2, 1.25, 2.6, 0.42, 0.6, 2, false], [0.86, 2.7, 4.6, 0.85, 0.9, 2, false],
  [0.02, 3.1, 6.2, 1.25, 0.95, 0, true], [1.02, 2.35, 5.6, 1.15, 0.92, 1, true], [0.04, 0.585, 2.5, 0.36, 0.85, 1, false], [0.985, 0.645, 2.9, 0.38, 0.85, 0, false],
]
function nuages(ctx: Ctx, v: Vue, images: Images, devant: boolean) {
  if (v.t < T.depart) return
  const reste = MONTEE - cheminA(v.t)
  NUAGES.forEach(([x, fin, taille, vitesse, opacite, image, avant], i) => {
    if (avant !== devant) return
    const l = taille * v.u
    const y = fin * v.h - reste * COURSE * vitesse + (v.t > T.prise ? 3 * Math.sin(v.t * 0.8 + i) : 0)
    if (y < -l || y > v.h + l) return
    ctx.globalAlpha = opacite * doux((v.t - T.depart) / 0.2)
    ctx.drawImage(images.nuages[image], x * v.l - l / 2, y - l * 0.27, l, l * 0.54)
  })
  ctx.globalAlpha = 1
}

/** Traits de vitesse qui filent vers le bas, dans l'axe de la trajectoire. */
function vent(ctx: Ctx, v: Vue, devant: boolean) {
  const force = vitesseA(v.t)
  if (force < 0.02) return
  const parcours = cheminA(v.t) * COURSE
  const portee = v.h * 1.5
  ctx.save()
  ctx.translate(v.l / 2, v.h / 2)
  ctx.rotate(v.angle)
  const [debut, fin] = devant ? [44, 56] : [0, 44]
  for (let i = debut; i < fin; i++) {
    const vitesse = devant ? 1.5 + hasard(i) * 0.5 : 0.8 + hasard(i) * 0.6
    const long = (devant ? 210 : 90 + hasard(i + 50) * 170) * (v.h / 844) * (0.25 + 0.75 * force)
    let x = (hasard(i + 100) - 0.5) * v.l * 1.35
    if (devant) x = Math.sign(x || 1) * (v.l * 0.27 + Math.abs(x) * 0.5) // jamais devant son visage
    const y = ((hasard(i + 150) * portee + parcours * vitesse) % (portee + long)) - portee / 2 - long / 2
    const largeur = (devant ? 7 : 2 + hasard(i + 200) * 4) * (v.u / 62)
    const couleur = i % 6 === 0 ? `rgba(246,178,74,${0.6 * force})` : `rgba(134,156,190,${(devant ? 0.42 : 0.22 + hasard(i + 250) * 0.3) * force})`
    trait(ctx, [[x, y - long / 2], [x, y], [x, y + long / 2]], largeur, couleur, 0.75)
  }
  ctx.restore()
}

/** L'air qui s'ouvre sur son aile tendue et sa tête, puis glisse le long de son corps. */
function sillage(ctx: Ctx, v: Vue) {
  const force = vitesseA(v.t) * (1 - borne((v.t - T.prise) / 0.12)) * doux((v.t - T.depart - 0.1) / 0.2)
  if (force < 0.02) return
  ctx.save()
  ctx.translate(v.x, v.y)
  ctx.rotate(v.angle)
  ctx.scale(v.zoom * v.u, v.zoom * v.u)
  for (let i = 0; i < 8; i++) {
    const cote = i % 2 ? 1 : -1
    const ecart = 1 + (i >> 1) * 0.17
    const phase = (v.t * (2.1 + hasard(i) * 0.7) + hasard(i + 9)) % 1
    const points: Point[] = []
    const [debut, fin] = [borne(phase * 1.5 - 0.5), borne(phase * 1.5)]
    for (let j = 0; j <= 14; j++) {
      const k = debut + (fin - debut) * (j / 14)
      const ouverture = Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5) * (1 - 0.18 * k)
      points.push([(cote > 0 ? 0.42 : -0.12) + cote * ouverture * (cote > 0 ? 1.62 : 1.5) * ecart, -2.75 - (i >> 1) * 0.12 + k * 5.4])
    }
    trait(ctx, points, 0.105, `rgba(140,163,198,${0.75 * force * Math.sin(Math.PI * phase)})`, 0.6)
  }
  ctx.restore()
}

const BRAISES = ['#e8482b', '#f98a2b', '#ffc63a', '#ff6a2a', '#ffd968']
/** Flammèches de papier qui se détachent de la traîne. */
function flammeches(ctx: Ctx, v: Vue) {
  for (let i = 0; i < 54; i++) {
    const vie = 0.34 + hasard(i) * 0.3
    const total = v.t / vie + hasard(i + 60)
    const age = total % 1
    const naissance = v.t - age * vie
    if (naissance < 0.32 || naissance > T.prise + 0.12) continue
    const g = i * 13 + Math.floor(total)
    const fort = naissance < T.depart ? 0.35 : 1
    const x = (hasard(g) - 0.5) * (1.5 + age * 1.5) - 0.05
    const y = 1.5 + hasard(g + 1) * 0.6 + age * (1.6 + hasard(g + 2) * 3.2) * fort
    const [ex, ey] = aEcran(v, x * (naissance < T.depart ? 1.4 : 1), y)
    eclat(ctx, ex, ey, v.u * (0.07 + hasard(g + 3) * 0.11) * (1 - age ** 1.6), v.t * 9 + g, BRAISES[g % 5])
  }
}

/* ---------- les étoiles ---------- */

/** x, hauteur finale (fractions de l'écran), rayon (unités), vitesse, tours */
const ETOILES: readonly (readonly [number, number, number, number, number])[] = [
  [0.10, 0.30, 0.30, 0.52, 1], [0.93, 0.44, 0.24, 0.46, -1], [0.17, 0.455, 0.17, 0.38, 2], [0.055, 0.205, 0.17, 0.40, -1], [0.945, 0.20, 0.27, 0.50, 1], [0.86, 0.535, 0.15, 0.36, 2],
  [0.3, 1.3, 0.34, 0.7, 1], [0.78, 1.55, 0.3, 0.75, -1], [0.12, 1.75, 0.42, 0.95, 1], [0.6, 1.95, 0.24, 0.65, 2], [0.95, 2.05, 0.46, 1.05, -1], [0.42, 1.12, 0.2, 0.5, 1], [0.05, 1.18, 0.22, 0.56, 1], [0.66, 1.22, 0.18, 0.48, -1],
]
function etoiles(ctx: Ctx, v: Vue) {
  if (v.t < T.vol) return
  const reste = MONTEE - cheminA(v.t)
  const lumiere = lumiereA(v.t)
  ETOILES.forEach(([x, fin, rayon, vitesse, sens], i) => {
    const y = fin * v.h - reste * COURSE * vitesse + (v.t > T.prise ? 4 * Math.sin(v.t * 1.3 + i * 2) : 0)
    if (y < -60 || y > v.h + 60) return
    const r = rayon * v.u * (1 + 0.12 * lumiere * Math.sin(v.t * 4 + i * 1.7))
    // Elles tournoient en passant, puis se posent face à nous.
    const elan = reste * 4 * sens
    etoile(ctx, x * v.l, y, r, 0.12 * Math.sin(v.t + i), 0.45 * Math.sin(elan * 1.5 + v.t * 1.1 + i), elan * 1.6 + 0.2 * Math.sin(v.t * 0.7 + i))
    if (fin < 1 && v.t > T.eclat + 0.15) scintille(ctx, x * v.l + r * 0.5, y - r * 0.55, r * 1.3 * Math.max(0, Math.sin(v.t * 2.6 + i * 1.9)) ** 6)
  })
}
/** Reflet à quatre branches. */
function scintille(ctx: Ctx, x: number, y: number, r: number) {
  if (r < 0.6) return
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const k = i % 2 ? r * 0.16 : r
    ctx.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k)
  }
  ctx.closePath()
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fffef6')
  g.addColorStop(0.3, '#fff3c0')
  g.addColorStop(1, '#ffc43c')
  ctx.fillStyle = g
  ctx.fill()
}
/** L'étoile qu'il va attraper : elle descend droit vers son aile. */
function etoileVisee(ctx: Ctx, v: Vue, images: Images) {
  const k = (v.t - (T.prise - 0.5)) / 0.5
  if (k <= 0 || v.t >= T.eclat) return // dès l'éclair, elle est dans l'image de Barza
  const [x, y] = etoileTenue(v, images, Math.max(v.t, T.prise + 0.05))
  const loin = (1 - borne(k)) ** 1.15
  const r = 0.72 * v.u * v.zoom
  const lx = x + Math.sin(v.angle) * loin * v.h * 0.62
  const ly = y - loin * v.h * 0.62
  halo(ctx, lx, ly, r * 2.6, 0.55)
  etoile(ctx, lx, ly, r, 0, 0.5 * Math.sin(loin * 9), loin * 5 - 0.35)
}

/* ---------- la lumière ---------- */

function halo(ctx: Ctx, x: number, y: number, r: number, force: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(255,214,92,${0.9 * force})`)
  g.addColorStop(0.35, `rgba(255,226,140,${0.45 * force})`)
  g.addColorStop(1, 'rgba(255,240,190,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}

/** Rayons qui partent de l'étoile et balaient la page, en deux nappes de sens contraires. */
function rayons(ctx: Ctx, v: Vue, images: Images) {
  const force = lumiereA(v.t)
  if (!force) return
  const [x, y] = etoileTenue(v, images)
  const eveil = freine((v.t - T.eclat) / 0.4)
  const R = v.h * 0.78 * eveil
  const eclair = 1 + 1.1 * Math.exp(-(v.t - T.eclat) * 4)
  for (const [n, tours, part, opacite] of [[9, 0.16, 0.5, 0.5], [7, -0.11, 0.36, 0.42]]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, R)
    const o = Math.min(0.95, opacite * force * eclair)
    g.addColorStop(0, `rgba(255,205,70,${o})`)
    g.addColorStop(0.3, `rgba(255,218,110,${o * 0.6})`)
    g.addColorStop(0.68, `rgba(255,232,160,${o * 0.24})`)
    g.addColorStop(1, 'rgba(255,240,190,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI + v.t * tours * 2 + hasard(i + n) * 0.25
      const demi = (Math.PI / n) * part * (0.7 + 0.6 * hasard(i + n * 3))
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(a - demi) * R, y + Math.sin(a - demi) * R)
      ctx.lineTo(x + Math.cos(a + demi) * R, y + Math.sin(a + demi) * R)
      ctx.closePath()
    }
    ctx.fill()
  }
  halo(ctx, x, y, v.u * 2.7 * eveil, 0.85 * force)
}

/** À la prise : éclair, onde de choc en papier, éclats projetés. */
function choc(ctx: Ctx, v: Vue, images: Images) {
  const dt = v.t - T.eclat
  if (dt < 0 || dt > 0.9) return
  const [x, y] = etoileTenue(v, images)
  // Onde de lumière : un anneau flou qui s'élargit et s'éteint.
  const onde = (k: number, epaisseur: number, couleur: string, force: number) => {
    if (k <= 0 || k >= 1) return
    const r = v.u * (0.8 + 7.5 * freine(k))
    const dedans = Math.max(0, 1 - (epaisseur * v.u * (1.2 - k)) / r)
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    const o = force * (1 - k) ** 1.3
    g.addColorStop(0, `rgba(${couleur},0)`)
    g.addColorStop(dedans, `rgba(${couleur},0)`)
    g.addColorStop(dedans + (1 - dedans) * 0.7, `rgba(${couleur},${o})`)
    g.addColorStop(1, `rgba(${couleur},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  onde(dt / 0.6, 1.5, '255,196,60', 0.95)
  onde((dt - 0.1) / 0.65, 0.9, '249,138,43', 0.6)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * Math.PI + hasard(i) * 0.3
    const k = borne(dt / (0.55 + hasard(i + 5) * 0.3))
    if (k >= 1) continue
    const r = v.u * (0.6 + (2 + hasard(i + 9) * 3.4) * freine(k))
    const taille = v.u * (0.1 + hasard(i + 3) * 0.12) * (1 - k)
    if (i % 3) eclat(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, taille * 1.2, dt * 12 + i, BRAISES[i % 5])
    else etoile(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, taille * 1.7, 0, 0.6 * Math.sin(dt * 9 + i), dt * 6 + i)
  }
}
function eclair(ctx: Ctx, v: Vue, images: Images) {
  const dt = v.t - T.eclat
  if (dt < -0.02 || dt > 0.24) return
  const k = (1 - borne(dt / 0.24)) ** 1.5
  const [x, y] = etoileTenue(v, images)
  const r = v.u * (2.6 + 2.2 * freine(dt / 0.2))
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(255,255,250,${k})`)
  g.addColorStop(0.35, `rgba(255,248,214,${0.75 * k})`)
  g.addColorStop(1, 'rgba(255,240,190,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  scintille(ctx, x, y, v.u * 2.6 * Math.sin(Math.PI * Math.sqrt(k)))
}

type Rvb = readonly [number, number, number]
const PAPIERS: readonly (readonly [Rvb, Rvb])[] = [
  [[232, 84, 74], [172, 46, 42]], [[255, 214, 92], [226, 148, 24]], [[190, 172, 218], [132, 112, 170]], [[124, 184, 230], [70, 128, 184]], [[250, 150, 60], [208, 96, 26]], [[134, 190, 122], [80, 138, 76]],
]
/** Confettis de papier : deux gerbes à l'ouverture de la bulle, puis une pluie qui s'éclaircit. */
function confettis(ctx: Ctx, v: Vue) {
  const dt = v.t - T.bulle
  if (dt < 0 || dt > 5) return
  const bas = v.h * MILIEU + 2.5 * v.u // ils s'effacent avant les chiffres
  for (let i = 0; i < 84; i++) {
    const cote = i % 2 ? 1 : -1
    const s = dt - hasard(i + 7) * 0.16
    if (s < 0) continue
    // Gerbe depuis les bords, freinée par l'air, puis chute lente en se balançant.
    const [vx, vy] = [(0.25 + hasard(i) * 0.75) * v.l * 0.62, (0.5 + hasard(i + 1) * 0.6) * v.h * 0.62]
    const air = 1 - Math.exp(-s * 3.2)
    const x = v.l / 2 + cote * (v.l * 0.56 - vx * air) + Math.sin(s * 2.4 + i) * 9
    const y = v.h * 0.6 - vy * air + (52 + hasard(i + 2) * 62) * s * s ** 0.35 * (v.h / 844)
    if (y > bas) continue
    ctx.globalAlpha = borne((bas - y) / (v.u * 0.9))
    const [clair, sombre] = PAPIERS[i % PAPIERS.length]
    confetti(ctx, x, y, v.u * (0.09 + hasard(i + 3) * 0.065), s * (3 + hasard(i + 4) * 4) + i, s * (2 + hasard(i + 5) * 3), s * 1.5 + i, clair, sombre)
  }
  ctx.globalAlpha = 1
}

/** Trois gerbes de lumière, l'une après l'autre : retard, x, y (fractions), taille, couleurs. */
const GERBES: readonly (readonly [number, number, number, number, string, string])[] = [
  [0.22, 0.13, 0.36, 1.5, '#e8544a', '#ffb347'], [0.5, 0.9, 0.33, 1.25, '#9d86c6', '#f2c94e'], [0.8, 0.2, 0.17, 1.15, '#f2a52b', '#e8544a'],
]
function gerbes(ctx: Ctx, v: Vue) {
  for (const [retard, x, y, taille, c1, c2] of GERBES) {
    const k = (v.t - T.bulle - retard) / 0.7
    if (k <= 0 || k >= 1) continue
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 2 * Math.PI
      const court = i % 2 ? 0.66 : 1
      const loin = taille * v.u * court * freine(k * 1.15)
      const pres = taille * v.u * court * freine(borne(k * 1.15 - 0.22) * 1.05)
      const p = (r: number): Point => [x * v.l + Math.cos(a) * r, y * v.h + Math.sin(a) * r + 10 * k * k]
      trait(ctx, [p(pres), p((pres + loin) / 2), p(loin)], v.u * 0.1 * (1 - k * 0.6), i % 2 ? c2 : c1, 0.75)
    }
  }
}

/* ---------- l'image entière ---------- */

/** Dessine la scène à l'instant `t` dans un écran de `l` × `h` pixels CSS. Renvoie faux si l'image de Barza n'est pas prête. */
export function dessiner(ctx: Ctx, l: number, h: number, t: number, images: Images): boolean {
  const v = vueA(l, h, t)
  const barza = images.barza(imageA(images.segments, t))
  ctx.save()
  const s = t - T.eclat
  if (s > 0 && s < 0.35) ctx.translate(Math.sin(s * 85) * 5 * (1 - s / 0.35), Math.cos(s * 70) * 4 * (1 - s / 0.35))
  rayons(ctx, v, images)
  sol(ctx, v, images)
  nuages(ctx, v, images, false)
  vent(ctx, v, false)
  etoiles(ctx, v)
  choc(ctx, v, images)
  eclair(ctx, v, images)
  flammeches(ctx, v)
  // Derrière Barza : rien ne passe devant son visage ni sur l'étoile.
  gerbes(ctx, v)
  confettis(ctx, v)
  if (barza) {
    ctx.save()
    ctx.translate(v.x, v.y)
    ctx.rotate(v.angle)
    const [li, hi] = [CADRE.l * v.u * v.zoom, CADRE.h * v.u * v.zoom]
    ctx.drawImage(barza, -CADRE.x * li, -CADRE.y * hi, li, hi)
    ctx.restore()
  }
  etoileVisee(ctx, v, images)
  sillage(ctx, v)
  vent(ctx, v, true)
  nuages(ctx, v, images, true)
  if (t > T.pose) {
    const [x, y] = etoileTenue(v, images)
    scintille(ctx, x + v.u * 0.22, y - v.u * 0.2, v.u * 0.85 * Math.max(0, Math.sin((t - T.gloire) * Math.PI + 0.9)) ** 10)
  }
  ctx.restore()
  return !!barza
}

/** Ouverture de la bulle : opacité et taille. */
export function bulleA(t: number): { opacite: number; taille: number; angle: number } {
  const dt = t - T.bulle
  return { opacite: borne(dt / 0.07), taille: 0.4 + 0.6 * pop(dt / 0.3), angle: dt > 0 && dt < 0.6 ? 4 * Math.sin(dt * 22) * (1 - dt / 0.6) : 0 }
}
