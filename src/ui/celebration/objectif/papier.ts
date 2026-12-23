// Petits papiers pliés dessinés en canvas : étoiles, éclats, confettis. Chaque facette prend la lumière selon son orientation,
// avec la même lumière (en haut à gauche) que les images de Barza.

type V3 = readonly [number, number, number]
type Rvb = readonly [number, number, number]
const LUMIERE: V3 = [-0.45, -0.55, 0.7]

/** Tirage pseudo-aléatoire stable : même graine, même valeur entre 0 et 1. */
export function hasard(graine: number): number {
  const x = Math.sin(graine * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function tourner([x, y, z]: V3, rx: number, ry: number, rz: number): V3 {
  const x1 = x * Math.cos(ry) + z * Math.sin(ry)
  const z1 = z * Math.cos(ry) - x * Math.sin(ry)
  const y2 = y * Math.cos(rx) - z1 * Math.sin(rx)
  const z2 = y * Math.sin(rx) + z1 * Math.cos(rx)
  return [x1 * Math.cos(rz) - y2 * Math.sin(rz), x1 * Math.sin(rz) + y2 * Math.cos(rz), z2]
}
/** Clarté d'une facette, de 0 (ombre) à 1 (pleine lumière), et son sens. */
function clarte(a: V3, b: V3, c: V3): { k: number; face: boolean } {
  const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const v: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const l = Math.hypot(...n) || 1
  const s = n[2] < 0 ? -1 : 1
  return { k: Math.max(0, ((n[0] * LUMIERE[0] + n[1] * LUMIERE[1] + n[2] * LUMIERE[2]) * s) / l), face: n[2] > 0 }
}
const teinte = (sombre: Rvb, clair: Rvb, k: number) => `rgb(${sombre.map((s, i) => Math.round(s + (clair[i] - s) * k)).join()})`

function facette(ctx: CanvasRenderingContext2D, points: readonly V3[], x: number, y: number, couleur: string) {
  ctx.beginPath()
  points.forEach((p, i) => (i ? ctx.lineTo(x + p[0], y + p[1]) : ctx.moveTo(x + p[0], y + p[1])))
  ctx.closePath()
  ctx.fillStyle = ctx.strokeStyle = couleur
  ctx.fill()
  ctx.stroke()
}

const OR: readonly [Rvb, Rvb] = [[240, 160, 24], [255, 226, 104]]
/** Étoile dorée à cinq branches, bombée, comme celle que Barza attrape. */
export function etoile(ctx: CanvasRenderingContext2D, x: number, y: number, rayon: number, rx: number, ry: number, rz: number): void {
  if (rayon < 0.4) return
  const pointe = (i: number): V3 => {
    const a = (i * Math.PI) / 5
    const r = i % 2 ? rayon * 0.46 : rayon
    return tourner([Math.sin(a) * r, -Math.cos(a) * r, 0], rx, ry, rz)
  }
  const devant = tourner([0, 0, 1], rx, ry, rz)[2] > 0 ? 1 : -1
  const coeur = tourner([0, 0, rayon * 0.35 * devant], rx, ry, rz)
  ctx.lineWidth = 0.6
  ctx.lineJoin = 'round'
  for (let i = 0; i < 10; i++) {
    const [a, b] = [pointe(i), pointe(i + 1)]
    facette(ctx, [coeur, a, b], x, y, teinte(OR[0], OR[1], clarte(coeur, a, b).k ** 1.2))
  }
}

/** Confetti plié en deux : deux pans qui se retournent en tombant. */
export function confetti(ctx: CanvasRenderingContext2D, x: number, y: number, taille: number, rx: number, ry: number, rz: number, clair: Rvb, sombre: Rvb): void {
  const p = ([a, b, c]: V3) => tourner([a * taille, b * taille, c * taille], rx, ry, rz)
  const [h, b, g1, g2, d1, d2] = [p([0, -0.8, 0]), p([0, 0.8, 0]), p([-0.6, -0.7, 0.3]), p([-0.6, 0.9, 0.3]), p([0.6, -0.7, 0.3]), p([0.6, 0.9, 0.3])]
  ctx.lineWidth = 0.4
  facette(ctx, [h, b, g2, g1], x, y, teinte(sombre, clair, clarte(h, b, g2).k))
  facette(ctx, [h, b, d2, d1], x, y, teinte(sombre, clair, clarte(h, d2, b).k))
}

/** Éclat de papier à trois pointes. */
export function eclat(ctx: CanvasRenderingContext2D, x: number, y: number, rayon: number, angle: number, couleur: string): void {
  if (rayon < 0.3) return
  const s = (j: number, r: number): V3 => [Math.cos(angle + j * 2.1) * rayon * r, Math.sin(angle + j * 2.1) * rayon * r, 0]
  ctx.lineWidth = 0.3
  facette(ctx, [s(0, 1.5), s(1, 0.8), s(2, 0.8)], x, y, couleur)
}

/** Trait effilé aux deux bouts, le long d'une ligne. `largeur` : épaisseur au plus large. */
export function trait(ctx: CanvasRenderingContext2D, points: readonly (readonly [number, number])[], largeur: number, couleur: string, ventre = 0.5): void {
  const n = points.length - 1
  const g: [number, number][] = []
  const d: [number, number][] = []
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)]
    const [bx, by] = points[Math.min(n, i + 1)]
    const l = Math.hypot(bx - ax, by - ay) || 1
    const k = i / n
    const e = (largeur / 2) * Math.sin(Math.PI * (k < ventre ? (k / ventre) * 0.5 : 0.5 + ((k - ventre) / (1 - ventre)) * 0.5))
    g.push([x - ((by - ay) / l) * e, y + ((bx - ax) / l) * e])
    d.unshift([x + ((by - ay) / l) * e, y - ((bx - ax) / l) * e])
  })
  ctx.beginPath()
  ;[...g, ...d].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = couleur
  ctx.fill()
}
