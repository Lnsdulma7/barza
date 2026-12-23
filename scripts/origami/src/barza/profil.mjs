// Barza de profil, en SVG (toile carrée -2 8 80 80) : le modèle 3D est projeté, éclairé, puis peint de l'arrière vers l'avant.
// Plumes, foulard, bec et pattes = facettes plates. Tête, corps et aile = grands pans bombés, un dégradé par pan.
import { V, RAD, camera } from './mini3d.mjs'
import { C, shade } from './couleurs.mjs'
import { eclairage } from './lumiere.mjs'
import { BOUCHE, POSES, modele, squelette } from './modele.mjs'

export { POSES }

const YAW = 86 // degrés : presque plein profil
const ELEVATION = 0.12 // radians : la caméra regarde à peine de haut
const ECHELLE = 14.7
const SOL = { x: 35.5, y: 83 }
/** Classe d'animation de chaque humeur (src/ui/Cigogne.svelte). */
const ANIMATIONS = { contente: 'x-happy', encourage: 'x-enc', fiere: 'x-proud', hourra: 'x-hourra', surprise: 'x-wow', triste: 'x-sad', endormie: 'x-sleep' }
/** Petits écarts de lumière d'un pan à l'autre : sans eux, le volume ressemble à un ballon. */
const NUANCES = [0.022, -0.03, 0.008, -0.014, 0.03, -0.022, 0]

const vue = camera(ELEVATION)
const arrondi = (n) => +n.toFixed(1)
const projeter = (v) => [SOL.x + v.x * ECHELLE, SOL.y - v.y * ECHELLE]
const origine = (rep) => projeter(vue(rep).origine)
const points = (pts) => pts.map(([x, y]) => `${arrondi(x)} ${arrondi(y)}`).join('L')
const facette = (pts, couleur) => `<path fill="${couleur}" stroke="${couleur}" d="M${points(pts)}z"/>`
const moyenne = (liste) => liste.reduce((a, b) => a + b, 0) / liste.length
const centre = (sommets) => sommets.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(sommets.length)
const normaleDe = ([a, b, c]) => b.clone().sub(a).cross(c.clone().sub(a))

/* ---------- pièces vues par la caméra ---------- */

function placerPlates(plates) {
  return plates.map((p) => {
    const rep = vue(p.repere)
    const sommets = p.sommets.map((s) => s.clone().applyRepere(rep))
    const milieu = centre(sommets)
    const n = V(0, 0, 0)
    sommets.forEach((s, i) => n.add(s.clone().cross(sommets[(i + 1) % sommets.length])))
    n.normalize()
    // La normale regarde la caméra (papier à deux faces) ou l'extérieur du morceau (l'anneau du foulard : loin du cou).
    const coeur = p.groupe === 'ring' ? rep.origine : centre(p.morceau.map((s) => V(...s))).applyRepere(rep)
    const envers = p.deuxFaces && p.groupe !== 'ring' ? n.z < 0 : n.dot(milieu.clone().sub(coeur)) < 0
    if (envers) n.negate()
    return { ...p, sommets, milieu, normale: n }
  })
}

function placerPans(pans) {
  return pans.map((p, rang) => {
    const rep = vue(p.repere)
    const pts = p.points.map((s) => s.clone().applyRepere(rep))
    const normales = pts.map(() => V(0, 0, 0))
    for (const t of p.triangles) {
      const n = normaleDe(t.map((i) => pts[i]))
      t.forEach((i) => normales[i].add(n))
    }
    normales.forEach((n) => n.normalize())
    return { ...p, points: pts, normales, nuance: p.groupe === 'coque' ? 0 : NUANCES[rang % NUANCES.length] }
  })
}

function trianglesDe(plates, pans) {
  const eventail = ({ sommets, morceau }) => sommets.slice(2).map((c, i) => ({ sommets: [sommets[0], sommets[i + 1], c], morceau }))
  const mailles = ({ points: pts, triangles, groupe }) => triangles.map((t) => ({ sommets: t.map((i) => pts[i]), morceau: groupe }))
  return [...plates.flatMap(eventail), ...pans.flatMap(mailles)]
}

/* ---------- grands pans bombés ---------- */

/** Partie visible d'un triangle : coupée là où la surface tourne le dos à la caméra. */
function partieVisible(triangle, pan) {
  const coins = triangle.map((i) => ({ p: pan.points[i], z: pan.normales[i].z }))
  return coins.flatMap((a, i) => {
    const b = coins[(i + 1) % 3]
    const garde = a.z >= 0 ? [a.p] : []
    return a.z < 0 === b.z < 0 ? garde : [...garde, a.p.clone().lerp(b.p, a.z / (a.z - b.z))]
  })
}

/** Contour exact d'un pan : les arêtes communes à deux triangles s'annulent, il reste le bord. */
function contour(pan) {
  const aretes = new Map()
  for (const t of pan.triangles) {
    const cles = partieVisible(t, pan)
      .map((p) => projeter(p).map((n) => +n.toFixed(2)).join())
      .filter((cle, i, liste) => cle !== liste[(i + 1) % liste.length])
    if (cles.length < 3) continue
    cles.forEach((a, i) => {
      const b = cles[(i + 1) % cles.length]
      if (!aretes.delete(`${b}|${a}`)) aretes.set(`${a}|${b}`, [a, b])
    })
  }
  const suivant = new Map(aretes.values())
  const boucles = []
  while (suivant.size) {
    let [cle] = suivant.keys()
    const boucle = []
    while (suivant.has(cle)) {
      boucle.push(cle.split(',').map(Number))
      const suite = suivant.get(cle)
      suivant.delete(cle)
      cle = suite
    }
    if (boucle.length > 2) boucles.push(boucle)
  }
  return boucles
}

/** Retire les points alignés avec leurs voisins. */
const simplifier = (boucle) =>
  boucle.filter((p, i) => {
    const a = boucle[(i + boucle.length - 1) % boucle.length]
    const b = boucle[(i + 1) % boucle.length]
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    return Math.abs((p[0] - a[0]) * dy - dx * (p[1] - a[1])) > 0.012 * Math.hypot(dx, dy)
  })

/** Dégradé linéaire qui colle le mieux à la lumière mesurée en quelques points du pan (moindres carrés). */
function ajusterLumiere(pan, lumiere) {
  const visibles = pan.points.map((_, i) => i).filter((i) => pan.normales[i].z > 0.02)
  const pas = Math.max(1, Math.floor(visibles.length / 12))
  const mesures = visibles
    .filter((_, k) => k % pas === 0)
    .map((i) => [...projeter(pan.points[i]), lumiere(pan.points[i], pan.normales[i], pan.groupe) + pan.nuance])
  if (!mesures.length) return null
  const [mx, my, clarte] = [0, 1, 2].map((k) => moyenne(mesures.map((m) => m[k])))
  let [xx, yy, xy, xl, yl] = [0.5, 0.5, 0, 0, 0]
  for (const [x, y, l] of mesures) {
    xx += (x - mx) ** 2
    yy += (y - my) ** 2
    xy += (x - mx) * (y - my)
    xl += (x - mx) * (l - clarte)
    yl += (y - my) * (l - clarte)
  }
  const det = xx * yy - xy * xy
  const [gx, gy] = [(xl * yy - yl * xy) / det, (yl * xx - xl * xy) / det]
  const pente = Math.hypot(gx, gy)
  return { mx, my, clarte, pente, ux: gx / (pente || 1), uy: gy / (pente || 1) }
}

/* ---------- visage et effets ---------- */

const trait = (d, largeur, couleur = C.ink) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round"/>`

function octogone(rx, ry, couleur) {
  const CLARTES = [0.95, 0.93, 0.95, 1, 1.04, 1.06, 1.04, 1]
  const bord = CLARTES.map((_, i) => [Math.cos(((i + 0.5) / 8) * 2 * Math.PI) * rx, Math.sin(((i + 0.5) / 8) * 2 * Math.PI) * ry])
  return CLARTES.map((f, i) => facette([bord[i], bord[(i + 1) % 8], [0, -ry * 0.1]], shade(couleur, f))).join('')
}

const YEUX = {
  c: () => trait('M-2.9 1.3C-2.3 -2.4 2.1 -2.6 2.9 1', 1.35),
  d: () => trait('M-2.9 -.5C-2 2 2.1 2 2.9 -.4', 1.35),
  o: () =>
    `<g class="blink">${octogone(2.3, 2.8, C.ink)}<circle cx="-.6" cy="-1" r=".75" fill="#fffdf8"/><circle cx=".8" cy=".9" r=".35" fill="#fffdf8"/></g>`,
}

/** Œil et joue posés sur la tête, à un angle depuis le bec et une hauteur (-1 à 1). */
function visage(pose, crane) {
  const rep = vue(crane)
  const surTete = (angle, z) => {
    const r = Math.sqrt(1 - z * z) * 1.02
    return projeter(V(-Math.sin(angle * RAD) * r, -Math.cos(angle * RAD) * r, z).applyRepere(rep))
  }
  const poser = ([x, y], dessin) => `<g transform="translate(${arrondi(x)} ${arrondi(y)}) rotate(${inclinaison(pose)})">${dessin}</g>`
  const oeil = surTete(52, 0.17)
  const sourcil = pose.sad ? trait('M-1.6 -4.3Q.6 -4.9 2.2 -7', 1) : ''
  return { oeil, dessin: poser(surTete(57, -0.25), octogone(2.75, 2, C.cheek)) + poser(oeil, YEUX[pose.eye]() + sourcil) }
}
const inclinaison = (pose) => -((pose.head || 0) + (pose.lean || 0))

function etoile(x, y, r, couleur) {
  const branche = (i) => {
    const a = (i / 8) * 2 * Math.PI - Math.PI / 2
    const l = i % 2 ? r * 0.3 : r
    return [x + Math.cos(a) * l, y + Math.sin(a) * l]
  }
  const pliures = [...Array(8)].map((_, i) => facette([[x, y], branche(i), branche(i + 1)], shade(couleur, i % 2 ? 0.86 : 1.08)))
  return `<g class="sp">${pliures.join('')}</g>`
}
function coeur(x, y, k) {
  const moitie = (cote, couleur) => facette([[0, 3], [3 * cote, -0.4], [2.6 * cote, -2], [1.4 * cote, -2.7], [0, -1.5]], couleur)
  return `<g transform="translate(${x} ${y}) scale(${k})">${moitie(-1, '#ea6474')}${moitie(1, '#d14c60')}</g>`
}
const CONFETTIS = [[12, 16, '#e85a6a'], [19, 10.5, '#f2c94e'], [63, 12, '#5ab0e0'], [72, 19, '#e85a6a'], [5, 26, '#5aa05a'], [74.5, 48, '#f2c94e']]

const EFFETS = {
  coeurs: () => coeur(66.5, 17, 0.95) + coeur(72.5, 25, 0.7),
  etoiles: () => etoile(66, 17, 4.2, '#f2c94e') + etoile(73, 24, 2.6, '#f2c94e'),
  exclam: () =>
    facette([[66, 12.5], [69.4, 12.5], [67.7, 21.5]], '#c8433d') + facette([[67.7, 23], [69, 24.4], [67.7, 25.8], [66.4, 24.4]], '#b0362f'),
  z: () => `<g class="zz">${trait('M65 13h5l-5 6h5', 1.2, '#7a9cc8')}${trait('M60 21h3l-3 3.6h3', 0.9, '#9ab6da')}</g>`,
  larme: ([x, y]) => {
    const moitie = (cote, couleur) => facette([[x - 3.6, y + 1.6], [x - 3.6 + 1.4 * cote, y + 4.3], [x - 3.6, y + 5.7]], couleur)
    return `<g class="tear">${moitie(1, '#8ec2ea')}${moitie(-1, '#6aa8dc')}</g>`
  },
  confettis: () => CONFETTIS.map(([x, y, c]) => facette([[x, y - 1.5], [x + 1.3, y], [x, y + 1.5], [x - 1.3, y]], c)).join(''),
}

/** Ombre des morceaux, flou de l'ombre au sol et grain du papier (charte). */
const filtres = (id) =>
  `<filter id="${id}ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".4" dy=".7" stdDeviation=".5" flood-color="#2a1a20" flood-opacity=".32"/></filter>` +
  `<filter id="${id}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1"/></filter>` +
  `<filter id="${id}pp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="2" result="n"/><feTurbulence type="fractalNoise" baseFrequency=".04 .9" numOctaves="2" seed="7" result="f"/><feBlend in="n" in2="f" mode="multiply" result="nf"/><feColorMatrix in="nf" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".22" intercept=".86"/><feFuncG type="linear" slope=".22" intercept=".86"/><feFuncB type="linear" slope=".22" intercept=".86"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter>`

/* ---------- dessin complet ---------- */

/** SVG d'une humeur. Un accessoire se pose à la place de <!--ACC-TETE--> ou <!--ACC-CORPS--> : il suit la tête ou le corps. */
export function barzaProfil(humeur) {
  const pose = POSES[humeur]
  const id = 'b'
  const reperes = squelette(pose, YAW)
  const brut = modele(pose, YAW)
  const plates = placerPlates(brut.plates)
  const pans = placerPans(brut.pans)
  const lumiere = eclairage(trianglesDe(plates, pans))
  const degrades = []

  const peindre = (liste) => liste.map((p) => facette(p.sommets.map(projeter), shade(p.couleur, lumiere(p.milieu, p.normale, p.morceau)))).join('')
  const visibles = (nom) => plates.filter((p) => p.groupe === nom && p.normale.z > 1e-3)
  const parProfondeur = (liste) => liste.sort((a, b) => a.milieu.z - b.milieu.z)
  const plies = (nom) => peindre(parProfondeur(visibles(nom)))
  /** Plumes en éventail : dans l'ordre du modèle, chacune recouvre la précédente. */
  const eventail = (nom) => peindre(visibles(nom))

  function remplir(pan, boucles) {
    const l = ajusterLumiere(pan, lumiere)
    if (!l) return null
    if (l.pente <= 0.0015) return shade(pan.couleur, l.clarte)
    const distances = boucles.flat().map(([x, y]) => (x - l.mx) * l.ux + (y - l.my) * l.uy)
    const [debut, fin] = [Math.min(...distances), Math.max(...distances)]
    const nom = `${id}g${degrades.length}`
    const bout = (d) => [arrondi(l.mx + l.ux * d), arrondi(l.my + l.uy * d)]
    const teinte = (d) => shade(pan.couleur, Math.max(0.6, Math.min(1.22, l.clarte + l.pente * d)))
    const [[x1, y1], [x2, y2]] = [bout(debut), bout(fin)]
    degrades.push(
      `<linearGradient id="${nom}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${teinte(debut)}"/><stop offset="1" stop-color="${teinte(fin)}"/></linearGradient>`,
    )
    return `url(#${nom})`
  }
  function bombes(nom) {
    const liste = pans.filter((p) => p.groupe === nom).sort((a, b) => moyenne(a.points.map((p) => p.z)) - moyenne(b.points.map((p) => p.z)))
    let dessin = ''
    let plis = ''
    for (const pan of liste) {
      const boucles = contour(pan)
      const couleur = boucles.length && remplir(pan, boucles)
      if (!couleur) continue
      const d = boucles.map((b) => `M${points(simplifier(b))}z`).join('')
      dessin += `<path fill="${couleur}" stroke="${couleur}" d="${d}"/>`
      plis += d
    }
    return `${dessin}<path d="${plis}" fill="none" stroke="#fffdf8" stroke-width=".22" stroke-opacity="${liste[0].trait}"/>`
  }

  const groupe = (nom, dessin) => `<g class="${nom}" filter="url(#${id}ds)">${dessin}</g>`
  const anneau = parProfondeur(visibles('ring'))
  const aile = `<g class="${pose.wing ? 'wl' : 'aile'}">${groupe('wing', eventail('wing'))}${groupe('coque', bombes('coque'))}</g>`
  const bouche = pose.jaw ? facette(BOUCHE.map(([os, y, z]) => projeter(V(0, y, z).applyRepere(vue(reperes[os])))), C.bouche) : ''
  const { oeil, dessin: face } = visage(pose, reperes.crane)

  // Accessoires dessinés pour l'humeur « contente » : ils suivent la tête (déplacée et penchée) ou le corps (penché).
  const repos = squelette(POSES.contente, YAW)
  const suivre = (os, angle, marque) => {
    const [[x0, y0], [x1, y1]] = [origine(repos[os]), origine(reperes[os])]
    return `<g transform="translate(${arrondi(x1)} ${arrondi(y1)}) rotate(${angle}) translate(${arrondi(-x0)} ${arrondi(-y0)})">${marque}</g>`
  }

  const [pied] = origine(reperes.racine)
  const papier = [
    `<ellipse cx="${arrondi(pied + 2.3)}" cy="${SOL.y + 0.7}" rx="14" ry="2.1" fill="#140b08" opacity=".2" filter="url(#${id}b1)"/>`,
    groupe('legA', plies('legA')),
    '<g class="up">',
    groupe('leg2', eventail('toe') + plies('legB')),
    groupe('fan', plies('tail')),
    groupe('body', bombes('body') + plies('jabot')),
    pose.wing ? '' : aile,
    // La tête s'enfonce dans le foulard : anneau entier derrière elle, plis de devant par-dessus.
    `<g>${peindre(anneau)}</g>`,
    '<g class="hd">',
    groupe('tuft', eventail('tuft')),
    groupe('beak', bouche + plies('jaw') + plies('beak')),
    groupe('head', bombes('head')),
    face,
    suivre('tete', inclinaison(pose), '<!--ACC-TETE-->'),
    '</g>',
    groupe('scarf', peindre(anneau.filter((p) => p.milieu.z > 0.05))),
    groupe('pan', plies('pan0') + plies('pan1')),
    groupe('knot', plies('knot')),
    pose.wing ? aile : '',
    suivre('buste', -(pose.lean || 0), '<!--ACC-CORPS-->'),
    '</g>',
  ].join('')
  const effets = pose.fx ? `<g class="fx">${EFFETS[pose.fx](oeil)}</g>` : ''
  return `<svg class="st ${ANIMATIONS[humeur]}" viewBox="-2 8 80 80" stroke-width=".2" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><defs>${filtres(id)}${degrades.join('')}</defs><g filter="url(#${id}pp)">${papier}</g>${effets}</svg>`
}
