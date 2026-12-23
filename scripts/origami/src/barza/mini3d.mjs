// Le strict nécessaire de géométrie 3D pour projeter Barza en SVG (pas de dépendance) : vecteurs, repères emboîtés, caméra.
// Un repère est une rotation 3×3 (trois axes) et une origine ; il est figé à sa création, donc un parent se crée avant ses enfants.
export const RAD = Math.PI / 180

export class Vec {
  constructor(x, y, z) {
    this.x = x
    this.y = y
    this.z = z
  }
  clone() { return new Vec(this.x, this.y, this.z) }
  toArray() { return [this.x, this.y, this.z] }
  add(v) { return this.addScaledVector(v, 1) }
  sub(v) { return this.addScaledVector(v, -1) }
  addScaledVector(v, k) {
    this.x += v.x * k
    this.y += v.y * k
    this.z += v.z * k
    return this
  }
  multiplyScalar(k) {
    this.x *= k
    this.y *= k
    this.z *= k
    return this
  }
  divideScalar(k) { return this.multiplyScalar(1 / k) }
  negate() { return this.multiplyScalar(-1) }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z }
  cross(v) {
    const { x, y, z } = this
    this.x = y * v.z - z * v.y
    this.y = z * v.x - x * v.z
    this.z = x * v.y - y * v.x
    return this
  }
  normalize() { return this.divideScalar(Math.hypot(this.x, this.y, this.z) || 1) }
  lerp(v, t) { return this.multiplyScalar(1 - t).addScaledVector(v, t) }
  /** Passe du repère donné à celui qui le contient. */
  applyRepere({ axes, origine }) {
    const [a, b, c] = axes
    const { x, y, z } = this
    this.x = a.x * x + b.x * y + c.x * z + origine.x
    this.y = a.y * x + b.y * y + c.y * z + origine.y
    this.z = a.z * x + b.z * y + c.z * z + origine.z
    return this
  }
}
export const V = (x, y, z) => new Vec(x, y, z)

/** Axes d'une rotation en degrés, dans l'ordre X, puis Y, puis Z (celui de Blender). */
function axesDe([rx, ry, rz]) {
  const [cx, sx, cy, sy, cz, sz] = [rx, ry, rz].flatMap((r) => [Math.cos(r * RAD), Math.sin(r * RAD)])
  return [
    V(cy * cz, cy * sz, -sy),
    V(sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy),
    V(cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy),
  ]
}

function composer(parent, enfant) {
  const rotation = { axes: parent.axes, origine: V(0, 0, 0) }
  return {
    axes: enfant.axes.map((a) => a.clone().applyRepere(rotation)),
    origine: enfant.origine.clone().applyRepere(parent),
  }
}

/** Repère posé dans `parent` : position, puis rotation en degrés, ou directement ses trois axes. */
export function repere(parent, position = [0, 0, 0], rotation = [0, 0, 0], axes = axesDe(rotation)) {
  const local = { axes, origine: V(...position) }
  return parent ? composer(parent, local) : local
}

/** Caméra qui plonge de `elevation` radians : renvoie la fonction « repère vu par la caméra ». */
export function camera(elevation) {
  const vue = repere(null, [0, 0, 0], [elevation / RAD, 0, 0])
  return (r) => composer(vue, r)
}
