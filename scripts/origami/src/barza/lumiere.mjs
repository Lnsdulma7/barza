// Éclairage de Barza : lumière en haut à gauche, ombres portées et creux (occlusion) par lancer de rayons entre ses propres morceaux.
import { V } from './mini3d.mjs'

const SOLEIL = V(-0.45, 0.62, 0.64).normalize()
/** Rayons voisins du soleil : adoucissent le bord des ombres. */
const PENOMBRE = [V(0, 0, 0), V(0.07, 0.02, 0), V(-0.05, 0.05, 0.03), V(0.02, -0.06, 0.05)].map((d) => SOLEIL.clone().add(d).normalize())
/** 16 directions réparties sur la sphère, pour l'occlusion. */
const SPHERE = [...Array(16)].map((_, i) => {
  const y = 1 - (i + 0.5) / 8
  const r = Math.sqrt(1 - y * y)
  const a = i * 2.39996
  return V(Math.cos(a) * r, y, Math.sin(a) * r)
})

/** Le rayon touche-t-il le triangle, à moins de `max` ? (Möller-Trumbore) */
function touche({ a, e1, e2 }, o, d, max) {
  const p = d.clone().cross(e2)
  const det = e1.dot(p)
  if (Math.abs(det) < 1e-9) return false
  const s = o.clone().sub(a)
  const u = s.dot(p) / det
  if (u < 0 || u > 1) return false
  const q = s.cross(e1)
  const v = d.dot(q) / det
  if (v < 0 || u + v > 1) return false
  const t = e2.dot(q) / det
  return t > 0.015 && t < max
}

/**
 * Renvoie la fonction de lumière d'une scène de triangles `{ sommets: [a, b, c], morceau }`.
 * Un morceau ne se fait pas d'ombre à lui-même.
 */
export function eclairage(triangles) {
  const T = triangles.map(({ sommets: [a, b, c], morceau }) => ({ a, e1: b.clone().sub(a), e2: c.clone().sub(a), morceau }))
  const bouche = (o, d, morceau, max) => T.some((t) => t.morceau !== morceau && touche(t, o, d, max))

  return (point, normale, morceau) => {
    const o = point.clone().addScaledVector(normale, 0.01)
    const ombre = PENOMBRE.filter((d) => bouche(o, d, morceau, 9)).length / PENOMBRE.length
    let ouvert = 0
    let total = 0
    for (const d of SPHERE) {
      const poids = d.dot(normale)
      if (poids <= 0.05) continue
      total += poids
      if (!bouche(o, d, morceau, 1.1)) ouvert += poids
    }
    const direct = 0.45 * Math.max(0, normale.dot(SOLEIL)) * (1 - 0.75 * ombre)
    const ciel = Math.max(0, normale.y) * 0.05
    const reflet = Math.max(0, normale.x * 0.62 + normale.z * 0.5 - normale.y * 0.1) * 0.13
    return (0.71 + direct + ciel + reflet) * (0.76 + 0.24 * (ouvert / total))
  }
}
