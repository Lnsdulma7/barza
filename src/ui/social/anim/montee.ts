// Montée en Platine : l'emblème d'Or tremble et éclate, le platine tombe comme une pièce et déplie ses ailes.
import { TONS } from '../ligue/embleme'
import { arriverPied, battre, montrerEphemeres, planer } from './ailes'
import { hasard, papiers } from './papiers'
import { centre, RESSORT, SORTIE, type Partition } from './partition'

/** Instant de l'éclatement. */
const B = 1250

export function partitionMontee(p: Partition): void {
  p.duree = 6200
  montrerEphemeres(p)
  const alea = hasard()
  const c = centre(p, p.$('.neuf')!)
  const or = TONS.or
  const platine = TONS.platine
  tremblement(p)
  eclatement(p, c)
  papiers(p, alea, c[0], c[1], 34, [or[1], or[2], '#fffdf8', or[1]], B, { ouverture: 360, vitesse: 640, gravite: 620 })
  chuteDuPlatine(p)

  // Deux battements d'ailes, Barza bondit, pluie de papiers.
  battre(p, '.neuf', B + 1570, 3, 20, 200)
  p.an(p.$('.neuf'), [{ transform: 'none' }, { transform: 'translateY(-34px) scale(1.06)', offset: 0.4 }, { transform: 'translateY(6px)', offset: 0.8 }, { transform: 'none' }], B + 1570, 860, 'ease-in-out', { fill: 'none' })
  p.an(p.$('.porteur'), [
    { transform: 'translateY(720px) scale(.86,1.2)' },
    { transform: 'translateY(-64px) scale(.95,1.08)', offset: 0.46, easing: 'ease-in' },
    { transform: 'translateY(4px) scale(1.12,.84)', offset: 0.7 },
    { transform: 'translateY(-20px) scale(.97,1.04)', offset: 0.84, easing: 'ease-in' },
    { transform: 'none' },
  ], B + 1450, 1150, SORTIE)
  const couleurs = [platine[1], platine[2], '#fffdf8', or[1], '#c4402f']
  const largeur = p.racine.clientWidth
  papiers(p, alea, -6, 560, 34, couleurs, B + 1800, { angle: -66, ouverture: 44, vitesse: 1150, gravite: 900, duree: 2600 })
  papiers(p, alea, largeur + 6, 560, 34, couleurs, B + 1800, { angle: -114, ouverture: 44, vitesse: 1150, gravite: 900, duree: 2600 })
  arriverPied(p, B + 2100)
  planer(p, '.neuf', B + 2650)
  p.an(p.$('.gain img'), [0, -14, 12, -9, 6, 0].map((x) => ({ transform: `rotate(${x}deg) scale(${x ? 1.18 : 1})` })), B + 3050, 700, 'ease-in-out', { fill: 'none' })
}

/** L'emblème d'Or se ramasse et tremble de plus en plus fort. */
function tremblement(p: Partition): void {
  const etapes: Keyframe[] = [{ transform: 'none' }, { transform: 'none', offset: 0.12 }, { transform: 'translateY(10px) scale(.92)', offset: 0.3 }]
  for (let i = 0; i < 16; i++) {
    const a = 1 + i * 0.5
    const s = i % 2 ? 1 : -1
    etapes.push({ transform: `translate(${s * a}px,${10 - i * 0.5}px) rotate(${s * a * 0.45}deg) scale(${0.92 + i * 0.011})`, offset: 0.32 + i * 0.042 })
  }
  etapes.push({ transform: 'scale(1.2)' })
  p.an(p.$('.vieux'), etapes, 0, B, 'linear')
  for (const g of p.$$('.vieux .ai')) {
    const d = Number(g.dataset.d)
    p.an(g, [{ transform: 'rotate(0)' }, { transform: `rotate(${d * 34}deg)`, offset: 0.75 }, { transform: `rotate(${d * -14}deg)` }], 250, B - 250, 'ease-in-out')
  }
  p.an(p.$('.ancienne'), [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(14px)' }], 0, 1050)
}

/** Il éclate : plumes d'or projetées, le ciel vire au platine. */
function eclatement(p: Partition, c: [number, number]): void {
  p.an(p.$('.vieux .an'), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.7)' }], B, 130)
  for (const g of p.$$('.vieux .pl')) {
    const d = Number(g.dataset.d)
    const k = Number(g.dataset.k)
    p.an(g, [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${d * (95 + k * 12)}px,${-60 + k * 46}px) rotate(${d * (200 + k * 60)}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${d * (125 + k * 14)}px,${30 + k * 60}px) rotate(${d * (330 + k * 60)}deg)`, opacity: 0 },
    ], B, 950, SORTIE)
  }
  p.an(p.$('.flash'), [{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(3)', opacity: 0.7, offset: 0.35 }, { transform: 'scale(5)', opacity: 0 }], B - 40, 620)
  p.an(p.$('.onde'), [{ transform: 'scale(.2)', opacity: 0.9 }, { transform: 'scale(4.6)', opacity: 0 }], B, 900, SORTIE)
  p.an(p.$('.ciel-final.apres'), [{ clipPath: `circle(0px at ${c[0]}px ${c[1]}px)` }, { clipPath: `circle(900px at ${c[0]}px ${c[1]}px)` }], B, 760, 'cubic-bezier(.3,.1,.3,1)')
  p.an(p.$('.resultat'), [0, -9, 8, -6, 5, -3, 0].map((x) => ({ transform: `translate(${x}px,${-x * 0.7}px)` })), B, 360, 'linear', { fill: 'none' })
}

/** Le platine tombe comme une pièce qui tourne, puis déplie ses ailes. */
function chuteDuPlatine(p: Partition): void {
  p.an(p.$('.neuf .an'), [
    { transform: 'scale(0,0)', opacity: 0 },
    { transform: 'scale(.5,.7)', opacity: 1, offset: 0.14 },
    { transform: 'scale(-1.15,1.2)', offset: 0.34 },
    { transform: 'scale(1.2,1.22)', offset: 0.54 },
    { transform: 'scale(-.7,1.14)', offset: 0.68 },
    { transform: 'scale(1.08,1.06)', offset: 0.84 },
    { transform: 'scale(1)' },
  ], B + 60, 850, 'linear')
  for (const g of p.$$('.neuf .pl')) {
    const d = Number(g.dataset.d)
    const k = Number(g.dataset.k)
    p.an(g, [{ transform: `rotate(${d * (100 - k * 18)}deg) scale(.1)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }], B + 760 + k * 85, 560, RESSORT)
  }
  p.$$('.neuf .lo').forEach((g, i) =>
    p.an(g, [{ transform: 'translateY(-46px) scale(3.4) rotate(90deg)', opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], B + 1300 + [1, 0, 2][i] * 130, 300, 'cubic-bezier(.5,0,.8,1.4)'),
  )
  p.an(p.$('.rayons'), [{ opacity: 0, transform: 'scale(.2) rotate(-60deg)' }, { opacity: 1, transform: 'none' }], B + 120, 1100, SORTIE)
}
