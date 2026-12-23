// Modèle 3D de Barza debout sur une patte : les pièces du Barza de la scène du feu (modèle Blender validé par Léo le 2026-12-23).
// Repère du modèle : avant = -Y, haut = +Z ; le côté visible de profil est -X. Angles en degrés.
import { V, RAD, repere } from './mini3d.mjs'
import { C, assombrir, eclaircir } from './couleurs.mjs'

/**
 * Pose de chaque humeur. `eye` : c = fermé en arc, d = endormi, o = ouvert ; `jaw` : ouverture du bec ; `head` / `lean` : tête et corps
 * penchés (positif = vers l'arrière) ; `lift` : aile écartée ; `wing` : aile levée ; `tuft` / `tuftBack` : taille et repli de la huppe.
 */
export const POSES = {
  contente: { eye: 'c' },
  encourage: { eye: 'c', jaw: 12, lift: 26, head: 3, fx: 'coeurs' },
  surprise: { eye: 'o', jaw: 29, head: 5, tuft: 1.22, fx: 'exclam' },
  fiere: { eye: 'c', head: 12, lean: 5, lift: -6, fx: 'etoiles' },
  endormie: { eye: 'd', head: -9, lean: -3, tuft: 0.9, tuftBack: 16, fx: 'z' },
  triste: { eye: 'o', head: -12, lean: -3, tuft: 0.88, tuftBack: 26, sad: true, fx: 'larme' },
  hourra: { eye: 'c', jaw: 22, head: 8, wing: true, tuft: 1.12, fx: 'confettis' },
}

const LONGUEUR_BEC = 1.5

/** Repères du squelette, sans les pièces : sert aussi à savoir où se trouve la tête dans chaque humeur. */
export function squelette(pose, yaw) {
  const racine = repere(repere(null, [0, 0, 0], [0, yaw, 0]), [0, 0, 0], [-90, 0, 0])
  const buste = repere(racine, [0, 0, 0], [-(pose.lean || 0), 0, 0])
  const torse = repere(buste, [0, 0.02, 1.04])
  const tete = repere(torse, [0, -0.05, 1.5], [-(pose.head || 0), 0, 0])
  const crane = repere(tete, [0, -0.03, 0.8])
  const bec = repere(tete, [0, -0.89, 0.7], [3 - (pose.jaw || 0) * 0.25, 0, 0])
  const machoire = repere(bec, [0, 0, 0], [pose.jaw || 0, 0, 0])
  return { racine, buste, torse, tete, crane, bec, machoire }
}

/** Découpe une face en petits triangles, chaque point ramené sur le volume par `poser` : le pan reste plié mais bombé. */
function decouper(coins, n, poser) {
  const points = []
  const triangles = []
  const connus = new Map()
  const ajouter = (q) => {
    const v = poser(q)
    const cle = v
      .toArray()
      .map((x) => x.toFixed(4))
      .join()
    if (!connus.has(cle)) {
      connus.set(cle, points.length)
      points.push(v)
    }
    return connus.get(cle)
  }
  const entre = (a, b, t) => a.clone().lerp(b, t)

  if (coins.length === 4) {
    const [a, b, c, d] = coins
    const g = [...Array(n + 1)].map((_, j) => [...Array(n + 1)].map((_, i) => ajouter(entre(entre(a, b, i / n), entre(d, c, i / n), j / n))))
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) triangles.push([g[j][i], g[j][i + 1], g[j + 1][i + 1]], [g[j][i], g[j + 1][i + 1], g[j + 1][i]])
  } else {
    const centre = coins.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(coins.length)
    coins.forEach((b, k) => {
      const c = coins[(k + 1) % coins.length]
      const g = [...Array(n + 1)].map((_, j) =>
        [...Array(n - j + 1)].map((_, i) =>
          ajouter(
            centre
              .clone()
              .addScaledVector(b.clone().sub(centre), i / n)
              .addScaledVector(c.clone().sub(centre), j / n),
          ),
        ),
      )
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n - j; i++) {
          triangles.push([g[j][i], g[j][i + 1], g[j + 1][i]])
          if (i < n - j - 1) triangles.push([g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]])
        }
    })
  }
  // Tous les triangles tournés vers l'extérieur.
  const versDehors = ([i, j, k]) => {
    const [a, b, c] = [points[i], points[j], points[k]]
    const dehors = b.clone().sub(a).cross(c.clone().sub(a)).dot(a) >= 0
    return dehors ? [i, j, k] : [i, k, j]
  }
  return { points, triangles: triangles.map(versDehors) }
}

/** Anneaux de sommets autour d'un axe (`[angle, nombre, décalage]`) et les faces qui les relient. */
function anneaux(liste, placer) {
  const sommets = []
  const rangs = liste.map(([angle, n, decalage]) =>
    [...Array(n)].map((_, i) => sommets.push(placer(angle, decalage + (360 * i) / n)) - 1),
  )
  const faces = [rangs[0]]
  for (let k = 0; k < rangs.length - 1; k++) {
    const [a, b] = [rangs[k], rangs[k + 1]]
    a.forEach((_, i) => faces.push([a[i], a[(i + 1) % a.length], b[(i + 1) % b.length], b[i]]))
  }
  faces.push(rangs.at(-1))
  return { sommets, faces }
}

/** Construit toutes les pièces : `plates` (facettes) et `pans` (grands pans bombés), rangées par groupe de dessin. */
export function modele(pose, yaw) {
  const plates = []
  const pans = []
  const { racine, buste, torse, crane, bec, machoire } = squelette(pose, yaw)

  const plier = (rep, groupe, sommets, faces, couleur, deuxFaces = false) =>
    faces.forEach((face, i) =>
      plates.push({
        repere: rep,
        groupe,
        sommets: face.map((k) => V(...sommets[k])),
        couleur: Array.isArray(couleur) ? couleur[i % couleur.length] : couleur,
        deuxFaces,
        morceau: sommets,
      }),
    )

  /** Volume en papier : `rayon(direction)` donne sa forme, `galbe` va de 0 (facettes plates) à 1 (rond). */
  const volume = (rep, groupe, { sommets, faces }, rayon, { galbe, couleur, trait, finesse = 7 }) => {
    const surface = sommets.map((s) => {
      const d = s.clone().normalize()
      return d.clone().multiplyScalar(rayon(d))
    })
    const poser = (q) => {
      const d = q.clone().normalize()
      return q.clone().lerp(d.clone().multiplyScalar(rayon(d)), galbe)
    }
    for (const face of faces)
      pans.push({ repere: rep, groupe, couleur, trait, ...decouper(face.map((i) => surface[i]), finesse, poser) })
  }

  /** Plume pliée en deux sur sa longueur. `creux` : sens et force du pli. */
  const feuille = (rep, groupe, longueur, largeur, couleur, creux) => {
    const [l, w, c] = [longueur, largeur, creux * largeur]
    const bord = [[0, 0, 0], [w * 0.8, c, -0.28 * l], [w, c, -0.62 * l], [0, 0, -l], [-w, c, -0.62 * l], [-w * 0.8, c, -0.28 * l]]
    plier(rep, groupe, bord, [[0, 1, 2, 3], [0, 3, 4, 5]], couleur, true)
  }
  /** Plume à plat dans le profil : `angle` depuis l'arrière horizontal, positif vers le haut. */
  const plume = (rep, groupe, longueur, largeur, couleur, position, angle) => {
    const vers = V(0, Math.cos(angle * RAD), Math.sin(angle * RAD))
    const normale = V(-1, 0, 0)
    const z = vers.clone().negate()
    feuille(repere(rep, position, undefined, [normale.clone().cross(z), normale, z]), groupe, longueur, largeur, couleur, -0.22)
  }

  corps()
  aile()
  foulard()
  tete()
  pattes()
  return { plates, pans }

  function corps() {
    const rayon = (d) => {
      const taille = 1 + 0.08 * Math.max(0, -d.z) - 0.2 * Math.max(0, d.z) ** 1.3
      return taille / Math.hypot(d.x / 0.92, d.y / (d.y < 0 ? 1.03 : 0.98), d.z / 0.88)
    }
    const boule = anneaux([[-60, 8, 10], [-6, 8, 10], [36, 8, 10], [68, 8, 10]], (e, a) =>
      V(Math.sin(a * RAD) * Math.cos(e * RAD), -Math.cos(a * RAD) * Math.cos(e * RAD), Math.sin(e * RAD)),
    )
    volume(repere(torse, [0, -0.04, 0.72]), 'body', boule, rayon, { galbe: 0.92, couleur: C.cream, trait: 0.24 })

    // Petites plumes du poitrail, côté visible seulement ; l'aile levée découvre le ventre, on les retire.
    const rangs = [[1.2, 0.86, 7, 0.36], [1.34, 0.76, 6, 0.32]]
    if (!pose.wing)
      rangs.forEach(([z, r, n, longueur], rang) => {
        for (let i = 0; i < n; i++) {
          const a = (i - (n - 1) / 2) * 24
          if (a > 10) continue
          const place = [Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r - 0.03, z]
          feuille(repere(torse, place, [-16, 0, a]), 'jabot', longueur, 0.17, C.jabot[rang], 0.25)
        }
      })

    const queue = [[-26, 0.86, 0.17, 1], [-42, 0.92, 0.17, 0], [-58, 0.84, 0.16, 2]]
    queue.forEach(([angle, l, w, ton], k) => plume(torse, 'tail', l, w, C.slate[ton], [0.05 * k - 0.05, 0.52, 0.62 - 0.07 * k], angle))
  }

  function aile() {
    const ecart = pose.lift || 0
    const epaule = repere(torse, [-0.74, 0.1, 1.12])
    if (pose.wing) {
      const levees = [[80, 1.05, 0.18], [61, 1.2, 0.19], [42, 1.2, 0.19], [23, 1.02, 0.18]]
      levees.forEach(([angle, l, w], k) => plume(epaule, 'wing', l, w, C.slate[k], [-0.03 * k, 0.42 + 0.05 * k, 0.3 - 0.07 * k], angle))
    } else {
      const baissees = [[-28, 1.12, 0.165], [-43, 1.16, 0.17], [-58, 1.1, 0.17], [-73, 0.96, 0.16]]
      baissees.forEach(([angle, l, w], k) =>
        plume(epaule, 'wing', l, w, C.slate[k], [-0.03 * k, 0.16 - 0.05 * k, -0.1 - 0.03 * k], angle + ecart * (1.15 - k * 0.15)),
      )
    }
    const coque = repere(epaule, pose.wing ? [-0.08, 0.24, 0.1] : [-0.06, 0.08, -0.14], [pose.wing ? 136 : 34 + ecart, 0, 0])
    const rayon = (d) => (1 + 0.12 * d.z) / Math.hypot(d.x / 0.24, d.y / 0.4, d.z / 0.6)
    const amande = anneaux([[28, 6, 0], [84, 6, 0], [136, 6, 0]], (a, z) =>
      V(-Math.sin(a * RAD) * Math.cos(z * RAD), Math.sin(a * RAD) * Math.sin(z * RAD), Math.cos(a * RAD)),
    )
    volume(coque, 'coque', amande, rayon, { galbe: 0.5, couleur: C.coque, trait: 0.55, finesse: 5 })
  }

  function foulard() {
    const cou = repere(torse, [0, -0.03, 1.5], [5, 0, 0])
    const ROUGE = C.foulard
    // Anneau plissé : 18 plis, un sur deux rentré et plus sombre.
    const PLIS = 18
    const profil = [[0.72, 0.2], [0.88, 0.13], [0.95, -0.02], [0.89, -0.17], [0.7, -0.22]]
    const tour = []
    for (let i = 0; i < PLIS; i++) {
      const a = (2 * Math.PI * i) / PLIS
      const [k, dz] = i % 2 ? [1, 0.03] : [0.93, -0.02]
      for (const [r, z] of profil) tour.push([Math.sin(a) * r * k, -Math.cos(a) * r * k * 0.98, z + dz])
    }
    for (let i = 0; i < PLIS; i++) {
      const [ici, suite] = [i * profil.length, ((i + 1) % PLIS) * profil.length]
      for (let j = 0; j < profil.length - 1; j++)
        plier(cou, 'ring', tour, [[ici + j, ici + j + 1, suite + j + 1, suite + j]], i % 2 ? ROUGE : assombrir(ROUGE, 0.1))
    }

    const az = -50
    const noeud = repere(cou, [Math.sin(az * RAD) * 0.94, -Math.cos(az * RAD) * 0.94, -0.04], [-4, 0, az])
    const pansDuFoulard = [[-0.15, 0.8, 11, assombrir(ROUGE, 0.12)], [0.15, 0.66, -12, ROUGE]]
    pansDuFoulard.forEach(([x, l, angle, ton], i) => {
      const bande = [
        [-0.17, 0, 0], [0, -0.045, 0], [0.17, 0, 0],
        [0.23, 0, -l * 0.55], [0, -0.05, -l * 0.55], [-0.23, 0, -l * 0.55],
        [0.23, -0.03, -l], [0, -0.07, -l * 0.92], [-0.23, -0.03, -l],
      ]
      const faces = [[0, 1, 4, 5], [1, 2, 3, 4], [5, 4, 7, 8], [4, 3, 6, 7]]
      plier(repere(noeud, [x, -0.02 - 0.03 * i, -0.04], [-7, -angle, 0]), 'pan' + i, bande, faces, [ton, assombrir(ton, 0.07)], true)
    })
    const boite = [
      [-0.21, -0.02, 0.19], [0.21, -0.02, 0.19], [0.25, -0.02, -0.15], [-0.25, -0.02, -0.15],
      [-0.12, -0.2, 0.09], [0.12, -0.2, 0.09], [0.14, -0.2, -0.08], [-0.14, -0.2, -0.08],
    ]
    plier(noeud, 'knot', boite, [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], eclaircir(ROUGE, 0.05), true)
  }

  function tete() {
    // Sept grands pans qui partent du bec.
    const rayon = (d) => 1 / Math.hypot(d.x / 1.02, d.y / 1.02, d.z)
    const boule = anneaux([[17, 7, 9], [56, 7, 9], [108, 7, 9], [150, 7, 9]], (a, z) =>
      V(Math.sin(a * RAD) * Math.sin(z * RAD), -Math.cos(a * RAD), Math.sin(a * RAD) * Math.cos(z * RAD)),
    )
    volume(crane, 'head', boule, rayon, { galbe: 0.93, couleur: C.cream, trait: 0.24, finesse: 8 })

    const l = LONGUEUR_BEC
    const haut = [
      [-0.21, 0, 0], [0, 0.02, 0.24], [0.21, 0, 0], [0, 0, -0.03],
      [-0.12, -l * 0.5, 0.01], [0, -l * 0.46, 0.15], [0.12, -l * 0.5, 0.01], [0, -l, 0],
    ]
    plier(bec, 'beak', haut, [[0, 1, 5, 4], [1, 2, 6, 5], [4, 5, 7], [5, 6, 7], [0, 4, 3], [4, 7, 3], [3, 7, 6], [3, 6, 2]], C.beakU)
    const bas = [[-0.17, 0, -0.02], [0.17, 0, -0.02], [0, 0, -0.18], [0, -l * 0.86, -0.02]]
    plier(machoire, 'jaw', bas, [[0, 1, 3], [0, 3, 2], [1, 2, 3]], C.beakL)

    const huppe = [[0.17, 32, 0.54], [0.03, 5, 0.68], [-0.1, -20, 0.54]]
    huppe.forEach(([y, angle, longueur], i) =>
      plume(crane, 'tuft', longueur * (pose.tuft || 1), 0.13, C.tuft[i], [0, y + 0.02, 0.9 - Math.abs(y) * 0.14], 80 - angle - (pose.tuftBack || 0)),
    )
  }

  function pattes() {
    const TOUR = [...Array(6)].map((_, i) => i)
    const os = (rep, groupe, de, a, r0, r1) => {
      const axe = V(...a).sub(V(...de)).normalize()
      const x = V(1, 0, 0)
      const y = x.clone().cross(axe)
      const bague = (centre, r) =>
        TOUR.map((i) => {
          const t = ((i + 0.5) / 6) * 2 * Math.PI
          return V(...centre).addScaledVector(x, Math.cos(t) * r).addScaledVector(y, Math.sin(t) * r).toArray()
        })
      plier(rep, groupe, [...bague(de, r0), ...bague(a, r1)], TOUR.map((i) => [i, (i + 1) % 6, 6 + ((i + 1) % 6), 6 + i]), C.leg, true)
    }
    // Patte posée au sol, trois doigts devant et un derrière.
    os(racine, 'legA', [-0.1, 0.06, 1.2], [-0.1, 0.06, 0.07], 0.085, 0.075)
    const pied = repere(racine, [-0.1, 0, 0.055], [84, 0, 0])
    for (const [angle, l] of [[-34, 0.36], [0, 0.42], [34, 0.36]]) {
      const w = 0.075
      const doigt = [
        [-w, 0, 0], [0, -w, 0], [w, 0, 0], [0, 0.05, 0],
        [-w * 1.15, 0, l * 0.72], [0, -w, l * 0.72], [w * 1.15, 0, l * 0.72], [0, 0, l],
      ]
      plier(repere(pied, [0, 0, 0], [0, angle, 0]), 'legA', doigt, [[0, 1, 5, 4], [1, 2, 6, 5], [4, 5, 7], [5, 6, 7], [2, 3, 7, 6], [3, 0, 4, 7]], C.leg)
    }
    os(racine, 'legA', [-0.1, 0.04, 0.07], [-0.1, 0.3, 0.05], 0.06, 0.04)
    // Patte levée (toujours, dans toutes les humeurs).
    os(buste, 'legB', [-0.02, -0.2, 1.05], [-0.02, -0.8, 0.72], 0.1, 0.085)
    os(buste, 'legB', [-0.02, -0.78, 0.76], [-0.02, -0.3, 0.49], 0.09, 0.072)
    for (const [angle, l] of [[-52, 0.27], [-84, 0.33], [-116, 0.27]]) plume(buste, 'toe', l, 0.062, C.leg, [-0.05, -0.3, 0.49], angle)
  }
}

/** Bouche ouverte : points [morceau, y, z] entre le haut et le bas du bec. */
export const BOUCHE = [
  ['bec', -0.05, 0],
  ['bec', -LONGUEUR_BEC * 0.62, 0],
  ['machoire', -LONGUEUR_BEC * 0.36, 0.05],
  ['machoire', -LONGUEUR_BEC * 0.52, -0.02],
  ['machoire', -0.05, -0.02],
]
