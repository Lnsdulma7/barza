// Changer de place : la ligne se soulève et saute les places (gain), ou deux joueurs passent devant (perte).
// La page montre déjà le classement final : on repart de l'ancien, puis on le rejoint.
import { t } from '../../../i18n'
import type { Foulard, Joueur } from '../../../engine/social'
import type { Depart } from '../ligue/classement'
import { nombre } from '../ligue/nombre'
import { bande, POSES } from '../images'
import { hasard, papiers } from './papiers'
import { centre, RESSORT, type Partition } from './partition'

const OMBRE = '0 10px 26px rgba(60,35,15,.26)'
const SANS_OMBRE = '0 0 0 rgba(60,35,15,0)'

interface Scene {
  p: Partition
  joueurs: Joueur[]
  depart: Depart
  lignes: HTMLElement[]
  /** Positions d'arrivée des lignes, dans la liste. */
  hauts: number[]
  moi: HTMLElement
  /** Place d'arrivée, à partir de 0. */
  a: number
  barPlace: HTMLElement
  barMot: HTMLElement
  motFinal: string
  oiseau: HTMLElement
  portrait: HTMLElement
}

export function partitionClassement(p: Partition, joueurs: Joueur[], depart: Depart, foulard: Foulard): void {
  const lignes = p.$$('.liste .cl')
  const a = joueurs.findIndex((j) => j.moi)
  const moi = lignes[a]
  const barMot = p.$('.mon-mot')!
  const s: Scene = {
    p, joueurs, depart, lignes, a, moi, barMot,
    hauts: lignes.map((r) => r.offsetTop),
    barPlace: p.$('.ma-place')!,
    motFinal: barMot.textContent ?? '',
    oiseau: envol(p, moi, foulard),
    portrait: moi.querySelector<HTMLElement>('.tt')!,
  }
  moi.style.zIndex = '5'
  rangDe(moi, depart.de)
  place(s, depart.de)
  if (a < depart.de) gagner(s)
  else perdre(s)
}

/** Barza en vol, qui remplace le portrait pendant le trajet. */
function envol(p: Partition, ligne: HTMLElement, foulard: Foulard): HTMLElement {
  const boite = document.createElement('span')
  boite.className = 'envol'
  boite.setAttribute('aria-hidden', 'true')
  const i = document.createElement('i')
  const { images, largeur, hauteur } = POSES.vol
  i.style.cssText = `display:block;aspect-ratio:${largeur}/${hauteur};background:url(${bande('vol', foulard)}) 0 0/${images * 100}% 100% no-repeat;animation:oiseau ${images * 70}ms steps(${images},jump-none) infinite`
  boite.append(i)
  p.ajouter(boite, ligne)
  return boite
}

const rangDe = (ligne: HTMLElement, i: number) => (ligne.querySelector('.no')!.textContent = String(i + 1))
const place = (s: Scene, i: number) => (s.barPlace.textContent = t('socialLigue.place', { n: i + 1 }))

const saut = (p: Partition, e: Element | null, debut: number) =>
  p.an(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.45)', offset: 0.35 }, { transform: 'scale(1)' }], debut, 340, 'ease-out', { fill: 'none' })

/** Un joueur et « moi » échangent leurs numéros à l'instant du croisement. */
function croiser(s: Scene, autre: HTMLElement, sonRang: number, monRang: number, instant: number): void {
  s.p.a(instant, () => {
    rangDe(autre, sonRang)
    rangDe(s.moi, monRang)
    place(s, monRang)
  })
  for (const e of [autre.querySelector('.no'), s.moi.querySelector('.no'), s.barPlace]) saut(s.p, e, instant)
}

/** Les XP montent, la ligne se soulève, puis saute les places une à une. */
function gagner(s: Scene): void {
  const { p, moi, depart, a, hauts, lignes, joueurs } = s
  const { de } = depart
  const T0 = 1350
  const PAS = 390
  const n = de - a
  const F = T0 + PAS * n
  const dy = (i: number) => hauts[i] - hauts[a]
  p.duree = 5400
  montrerDepart(p, moi.getBoundingClientRect().bottom + dy(de), F)
  s.barMot.textContent = t('socialLigue.gainXp', { xp: nombre(joueurs[a].xp - depart.xpAvant) })
  p.a(F - 150, () => (s.barMot.textContent = s.motFinal))

  const xp = moi.querySelector<HTMLElement>('.xp')!
  const jour = moi.querySelector<HTMLElement>('small')!
  p.image((q) => {
    const u = Math.max(0, Math.min(1, (q - 350) / 800))
    const e = 1 - (1 - u) ** 3
    xp.textContent = t('socialLigue.xp', { xp: nombre(Math.round(depart.xpAvant + (joueurs[a].xp - depart.xpAvant) * e)) })
    jour.textContent = t('socialLigue.aujourdhui', { xp: nombre(Math.round(depart.jourAvant + (joueurs[a].jour - depart.jourAvant) * e)) })
  })
  p.an(xp, [{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.7 }, { transform: 'scale(1)' }], 350, 950)

  const trajet: [number, number, number, number][] = [[0, dy(de), 1, 0], [900, dy(de), 1, 0], [T0 - 120, dy(de) + 9, 1.05, 0]]
  for (let i = 1; i <= n; i++) {
    const y = dy(de - i)
    trajet.push([T0 + PAS * (i - 1) + PAS * 0.55, y - (i === n ? 26 : 10), 1.07, i % 2 ? -2.2 : 2.2], [T0 + PAS * i - 20, y, 1.055, 0])
  }
  trajet.push([F + 110, 0, 1.075, 0], [F + 420, 0, 1, 0])
  const total = F + 420
  p.an(moi, trajet.map(([q, y, sc, r], i) => ({
    offset: q / total,
    transform: `translateY(${y}px) scale(${sc}${i === trajet.length - 2 ? ',.9' : ''}) rotate(${r}deg)`,
    easing: i > 2 ? 'cubic-bezier(.3,.6,.4,1)' : 'ease-in-out',
  })), 0, total, 'linear')
  p.an(moi, [{ boxShadow: SANS_OMBRE }, { boxShadow: OMBRE, borderRadius: '16px', offset: 0.12 }, { boxShadow: OMBRE, borderRadius: '16px', offset: 0.85 }, { boxShadow: SANS_OMBRE }], 800, F - 500)

  p.an(s.portrait, [{ opacity: 1 }, { opacity: 0 }], 1000, 120)
  p.an(s.oiseau, [
    { opacity: 0, transform: 'scale(.45)' },
    { opacity: 1, transform: 'scale(1.12) translateY(-6px)', offset: 0.09 },
    { opacity: 1, transform: 'scale(1) translateY(-8px) rotate(-8deg)', offset: 0.86 },
    { opacity: 1, transform: 'scale(.6)', offset: 0.97 },
    { opacity: 0, transform: 'scale(.5)' },
  ], 1000, F - 600, 'ease-in-out')
  p.an(s.portrait, [{ opacity: 0 }, { opacity: 1 }], F + 310, 60, 'linear', { fill: 'forwards' })

  lignes.slice(a + 1, de + 1).reverse().forEach((r, i) => {
    const debut = T0 + PAS * i + 90
    const d = hauts[de - i] - r.offsetTop
    const ecart = hauts[de - 1 - i] - r.offsetTop
    p.an(r, [{ transform: `translateY(${ecart}px)` }, { transform: `translate(${i % 2 ? -13 : 13}px,${d * 0.4}px) rotate(${i % 2 ? -2 : 2}deg)`, offset: 0.35 }, { transform: 'none' }], debut, 460, RESSORT)
    rangDe(r, de - 1 - i)
    croiser(s, r, de - i, de - 1 - i, debut + 60)
  })

  p.an(p.$('.zone.montee'), [{ transform: 'scale(1)' }, { transform: 'scale(1.045)', offset: 0.35 }, { transform: 'scale(1)' }], F + 80, 520, 'ease-out', { fill: 'none' })
  const [x, y] = centre(p, p.racine.querySelectorAll('.liste .cl')[a])
  const alea = hasard()
  const couleurs = ['#2f7a28', '#8fd07a', '#f3c84c', '#c4402f', '#fffdf8']
  papiers(p, alea, x - 150, y, 22, couleurs, F - 20, { angle: -112, ouverture: 70, vitesse: 560, gravite: 900, duree: 1500, largeur: 12 })
  papiers(p, alea, x + 150, y, 22, couleurs, F - 20, { angle: -68, ouverture: 70, vitesse: 560, gravite: 900, duree: 1500, largeur: 12 })
  plus(p, moi, `+${n}`, F + 60)
}

/** La ligne part parfois sous la barre du bas : la page descend jusqu'à elle, puis remonte une fois la place prise. */
function montrerDepart(p: Partition, basLigne: number, arrivee: number): void {
  const barre = p.$('.colle')!.getBoundingClientRect().top
  const descente = Math.max(0, basLigne - barre + 16)
  if (!descente) return
  window.scrollTo(0, descente)
  let fini = false
  p.image((t) => {
    if (fini) return
    const u = Math.max(0, Math.min(1, (t - arrivee - 900) / 700))
    window.scrollTo(0, descente * (1 - u * u * (3 - 2 * u)))
    // Remontée faite : la personne reprend la main sur le défilement.
    fini = u === 1
  })
}

/** La pastille « +3 » sur la ligne. */
function plus(p: Partition, ligne: HTMLElement, texte: string, debut: number): void {
  const e = document.createElement('span')
  e.className = 'gain-places'
  e.textContent = texte
  p.ajouter(e, ligne)
  p.an(e, [
    { opacity: 0, transform: 'translateY(16px) scale(.3)' },
    { opacity: 1, transform: 'none', offset: 0.2, easing: 'linear' },
    { opacity: 1, transform: 'none', offset: 0.88 },
    { opacity: 0, transform: 'translateY(-8px) scale(.9)' },
  ], debut, 2300, RESSORT)
}

/** Deux joueurs accélèrent et passent devant ; la ligne se pousse, puis se redresse. */
function perdre(s: Scene): void {
  const { p, moi, depart, a, hauts, lignes, joueurs } = s
  const { de } = depart
  const T0 = 900
  const PAS = 880
  const n = a - de
  const F = T0 + PAS * n
  const dy = (i: number) => hauts[i] - hauts[a]
  p.duree = 4700
  s.barMot.textContent = t('socialLigue.enPromotion')

  const trajet: [number, number, number, number][] = [[0, dy(de), 0, 0]]
  for (let i = 0; i < n; i++) {
    const q = T0 + PAS * i
    trajet.push([q + 250, dy(de + i), 0, 0], [q + 370, dy(de + i) + 16, i % 2 ? 9 : -9, i % 2 ? 2 : -2], [q + 640, dy(de + i + 1), 0, 0])
  }
  const total = trajet[trajet.length - 1][0]
  p.an(moi, trajet.map(([q, y, x, r]) => ({ offset: q / total, transform: `translate(${x}px,${y}px) rotate(${r}deg)`, easing: 'cubic-bezier(.4,0,.3,1.2)' })), 0, total, 'linear')

  lignes.slice(de, a).forEach((r, i) => {
    const debut = T0 + PAS * i
    const joueur = joueurs[de + i]
    const avant = depart.autres[joueur.id] ?? joueur.xp
    const xp = r.querySelector<HTMLElement>('.xp')!
    const d = hauts[de + 1 + i] - r.offsetTop
    p.image((q) => {
      const u = Math.max(0, Math.min(1, (q - debut + 420) / 520))
      xp.textContent = t('socialLigue.xp', { xp: nombre(Math.round(avant + (joueur.xp - avant) * (1 - (1 - u) ** 3))) })
      r.style.zIndex = q > debut - 60 && q < debut + 760 ? '7' : '1'
    })
    p.an(xp, [{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.7 }, { transform: 'scale(1)' }], debut - 420, 620, 'ease-out', { fill: 'none' })
    const leve = { boxShadow: '0 8px 22px rgba(60,35,15,.24)', borderRadius: '16px' }
    p.an(r, [
      { transform: `translateY(${d}px)`, boxShadow: SANS_OMBRE },
      { transform: `translateY(${d + 8}px) scale(1.03)`, ...leve, offset: 0.25 },
      { transform: `translateY(-14px) scale(1.06) rotate(${i % 2 ? 1.4 : -1.4}deg)`, ...leve, offset: 0.68 },
      { transform: 'none', boxShadow: SANS_OMBRE },
    ], debut, 760, 'ease-in-out')
    rangDe(r, de + 1 + i)
    croiser(s, r, de + i, de + 1 + i, debut + 400)
  })
  p.a(F - 480, () => (s.barMot.textContent = s.motFinal))

  // Barza s'ébroue et regarde déjà la place d'au-dessus.
  p.an(s.portrait, [{ opacity: 1 }, { opacity: 0 }], F + 80, 100, 'linear')
  p.an(s.oiseau, [
    { opacity: 0, transform: 'scale(.45)' },
    { opacity: 1, transform: 'scale(1.1) translateY(-10px) rotate(-10deg)', offset: 0.2 },
    { opacity: 1, transform: 'scale(1) translateY(-2px) rotate(7deg)', offset: 0.4 },
    { opacity: 1, transform: 'scale(1.06) translateY(-12px) rotate(-8deg)', offset: 0.62 },
    { opacity: 1, transform: 'scale(1) translateY(-3px)', offset: 0.84 },
    { opacity: 1, transform: 'scale(.6)', offset: 0.96 },
    { opacity: 0, transform: 'scale(.5)' },
  ], F + 80, 1300, 'ease-in-out')
  p.an(s.portrait, [{ opacity: 0 }, { opacity: 1 }], F + 1290, 60, 'linear', { fill: 'forwards' })
  p.an(p.$('.colle .btn'), [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: 0.4 }, { transform: 'scale(1)' }], F + 500, 460, 'ease-out', { fill: 'none', iterations: 2 })
  p.a(F + 150, () => (s.barMot.textContent = t('socialLigue.aReprendre', { n })))
  saut(p, s.barMot, F + 150)
  p.a(F + 2300, () => (s.barMot.textContent = s.motFinal))
}
