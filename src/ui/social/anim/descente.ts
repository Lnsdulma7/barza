// Descente en Argent : les ailes fatiguent, l'emblème tombe, Barza file dessous et le rattrape.
import { TONS } from '../ligue/embleme'
import { arriverPied, battre, montrerEphemeres, planer } from './ailes'
import { hasard, papiers } from './papiers'
import { centre, CHUTE, SORTIE, type Partition } from './partition'

/** Instant où l'emblème bascule. */
const D = 1150
/** Image du vol aux ailes levées, tenue quand Barza porte l'emblème. */
const AILES_LEVEES = 7

export function partitionDescente(p: Partition): void {
  p.duree = 5600
  montrerEphemeres(p)
  const c = centre(p, p.$('.neuf')!)
  fatigue(p)
  chute(p)

  // Barza file dessous, l'attrape et le remonte.
  p.an(p.$('.porteur'), [
    { transform: 'translate(-430px,250px) rotate(-16deg)', easing: 'cubic-bezier(.2,.7,.4,1)' },
    { transform: 'translate(-4px,150px) rotate(6deg)', offset: 0.33, easing: 'ease-out' },
    { transform: 'translate(0,176px) scale(1.07,.9)', offset: 0.43, easing: 'ease-in-out' },
    { transform: 'translate(0,-12px)', offset: 0.82, easing: 'ease-in-out' },
    { transform: 'none' },
  ], D + 100, 1950, 'linear')
  papiers(p, hasard(), c[0], c[1] + 225, 16, ['#fffdf8', TONS.argent[2], TONS.argent[1], TONS.or[1]], D + 850, { ouverture: 200, vitesse: 330, gravite: 380, duree: 1100, largeur: 10 })
  const oiseau = p.$('.porteur .oiseau')
  const battement = oiseau?.style.animation ?? ''
  let tenu = false
  p.image((t) => {
    const tenir = t > 1830 && t < 2420
    if (!oiseau || tenir === tenu) return
    tenu = tenir
    oiseau.style.animation = tenir ? 'none' : battement
    oiseau.style.backgroundPosition = tenir ? `${(AILES_LEVEES / (Number(oiseau.dataset.images) - 1)) * 100}% 0` : ''
  })

  // Un battement : prêt à repartir.
  battre(p, '.neuf', D + 2350, 2, 20, 220)
  p.an(p.$('.neuf'), [{ transform: 'none' }, { transform: 'translateY(-30px) scale(1.05)', offset: 0.45 }, { transform: 'translateY(5px)', offset: 0.82 }, { transform: 'none' }], D + 2350, 700, 'ease-in-out', { fill: 'none' })
  arriverPied(p, D + 2050)
  planer(p, '.neuf', D + 3150)
  p.an(p.$('.porteur'), [{ translate: '0 0' }, { translate: '0 -9px' }], D + 2200, 1300, 'ease-in-out', { iterations: Infinity, direction: 'alternate', fill: 'none' })
}

/** Les ailes fatiguent, une plume et le losange se détachent. */
function fatigue(p: Partition): void {
  p.an(p.$('.ancienne'), [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(14px)' }], 0, 1000)
  for (const g of p.$$('.vieux .ai')) {
    p.an(g, [0, -10, 12, -8, 22, 18, 26].map((x) => ({ transform: `rotate(${Number(g.dataset.d) * x}deg)` })), 150, D - 150, 'ease-in-out')
  }
  p.an(p.$('.vieux .lo'), [
    { transform: 'none' },
    { transform: 'translate(16px,-26px) rotate(120deg)', offset: 0.2, easing: 'ease-in' },
    { transform: 'translate(46px,330px) rotate(700deg)' },
  ], 620, 1250)
  for (const g of p.$$('.vieux .pl[data-k="2"]')) {
    const d = Number(g.dataset.d)
    p.an(g, [0, 1, 2, 3, 4, 5, 6].map((i) => ({
      transform: `translate(${d * (i ? 14 + Math.sin(i * 1.7) * 24 : 0)}px,${i * i * 6 + i * 8}px) rotate(${d * Math.sin(i * 1.5) * 46}deg)`,
      opacity: i > 4 ? (6 - i) / 2 : 1,
    })), d < 0 ? 640 : 800, 1050, 'linear')
  }
}

/** Il bascule et tombe, l'or devient argent. */
function chute(p: Partition): void {
  p.an(p.$('.socle'), [
    { transform: 'none' },
    { transform: 'translateY(-16px) rotate(-7deg)', offset: 0.16, easing: CHUTE },
    { transform: 'translateY(140px) rotate(22deg)', offset: 0.42, easing: SORTIE },
    { transform: 'translateY(156px) rotate(4deg)', offset: 0.52, easing: 'ease-in-out' },
    { transform: 'translateY(-18px) rotate(-5deg)', offset: 0.86, easing: 'ease-in-out' },
    { transform: 'none' },
  ], D, 2000, 'linear')
  p.an(p.$('.neuf'), [{ opacity: 0 }, { opacity: 1 }], D + 430, 420, 'linear')
  for (const e of p.$$('.vieux .an, .vieux .pl:not([data-k="2"])')) p.an(e, [{ opacity: 1 }, { opacity: 0 }], D + 620, 320, 'linear')
  p.an(p.$('.ciel-final.apres'), [{ opacity: 0 }, { opacity: 1 }], D + 350, 1100, 'ease-in-out')
}
