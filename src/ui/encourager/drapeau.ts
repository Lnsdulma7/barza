// Scène 3, « Le drapeau d'arrivée » (demande de Léo, 2026-12-24) : Barza entre par la droite, à reculons, une corde dans le bec ;
// il tire de toutes ses forces, le drapeau d'arrivée cède et glisse jusqu'à nous, il nous le montre de l'aile. Il reste avec nous.
import type { Motif } from '../../engine/sfx-motifs'
import type { Point } from '../film/papier'
import { borne, doux, FPS } from '../film/temps'
import { cordon, noeud } from './corde'
import { nuage, type Nuage } from './dessins'
import { ANCRES_DRAPEAU, chargerDrapeau, DRAPEAU } from './images'
import { lireImages, type Scene } from './scene'

/** Debout, Barza doit tenir sous la bulle : il est un peu plus petit que le modèle. */
const ECHELLE = 0.82
const ECHELLE_DRAPEAU = 0.92
/** Côté de l'image du drapeau, et place du pied du mât dans l'image (caméra de drapeau_seul.py). */
const COTE_DRAPEAU = 5.2 * ECHELLE_DRAPEAU
const PIED: Point = [-0.75 * ECHELLE_DRAPEAU, 2.17 * ECHELLE_DRAPEAU]

/** Où Barza et le mât s'arrêtent. */
const BARZA_X = -1.4
const MAT_X = 1.3
/** Il attend juste derrière le bord de l'écran. */
const DEHORS = 1.5
/** Distance entre Barza et le mât, corde tendue. */
const CORDE = 4.5
/** Hauteur du nœud sur le mât. */
const NOEUD_Y = -1.35
/** Où retombe le bout de la corde. */
const BOUT_AU_SOL: Point = [0.1, -0.03]
/** Il insiste quelques fois, puis se tient tranquille ; le drapeau flotte encore un peu. */
const FOIS_MONTRE = 6
const FLOTTE_ENCORE = 4

const duree = (nom: keyof typeof DRAPEAU) => DRAPEAU[nom][1] / FPS

export function deroulerDrapeau() {
  const cede = PARTS.length * duree('tire')
  const voila = cede + duree('cede')
  const montre = voila + duree('voila')
  return {
    cede,
    /** Il lâche la corde. */
    lache: cede + 0.12,
    /** Le drapeau s'arrête. */
    arret: cede + 0.34,
    voila, bulle: voila + 0.2, montre,
    /** Les boucles se jouent en entier : il finit sur sa première pose. */
    calme: montre + FOIS_MONTRE * duree('montre'),
  }
}
type Deroule = ReturnType<typeof deroulerDrapeau>

/** Part du chemin faite à chaque effort : le premier l'amène vite en scène, puis le drapeau pèse de plus en plus. */
const PARTS = [0.46, 0.29, 0.25]

/** Chemin fait en tirant (0 à 1) : un grand coup par effort, puis il reprend appui. */
function traction(t: number): number {
  return PARTS.reduce((chemin, part, i) => chemin + part * doux((t / duree('tire') - i) / 0.62), 0)
}

export function positionBarza(d: Deroule, t: number, demi: number): number {
  if (t < d.cede) return demi + DEHORS - (demi + DEHORS - BARZA_X) * traction(t)
  // La corde cède : il part en arrière, puis revient à sa place.
  return BARZA_X - 0.45 * Math.sin(Math.PI * doux((t - d.cede) / (d.montre - d.cede)))
}

export function positionMat(d: Deroule, t: number, demi: number): number {
  if (t < d.cede) return positionBarza(d, Math.max(0, t - 0.04), demi) + CORDE
  const k = borne((t - d.cede) / (d.arret - d.cede))
  return MAT_X + (BARZA_X + CORDE - MAT_X) * (1 - k) ** 1.5
}

/** Inclinaison du mât : il traîne en arrière quand on le tire, puis oscille à l'arrêt. */
function inclinaison(d: Deroule, t: number): number {
  if (t < d.arret) return 5 + 6 * doux((t - d.cede) / 0.15)
  const dt = t - d.arret
  return 11 * Math.exp(-5 * dt) * Math.cos(15 * dt)
}

const mouvements = (d: Deroule) => lireImages(DRAPEAU, [
  { nom: 'tire', debut: 0, boucle: true }, { nom: 'cede', debut: d.cede }, { nom: 'voila', debut: d.voila },
  { nom: 'montre', debut: d.montre, boucle: true },
])

function corde(d: Deroule, t: number, demi: number, bec: Point): string {
  const mat = positionMat(d, t, demi)
  const a = (inclinaison(d, t) * Math.PI) / 180
  const attache: Point = [mat - NOEUD_Y * Math.sin(a), NOEUD_Y * Math.cos(a)]
  const chute = borne((t - d.lache) / 0.3)
  // Lâché, le bout tombe du bec jusqu'au sol, et la corde suit.
  const bout: Point = [bec[0] + (BOUT_AU_SOL[0] - bec[0]) * chute, bec[1] + (BOUT_AU_SOL[1] - bec[1]) * chute ** 2]
  const effort = (t / duree('tire')) % 1
  const mou = t < d.cede ? 0.3 * (1 - doux(effort / 0.2)) + 0.3 * doux((effort - 0.7) / 0.3) : 0.35
  const tendue: Point = [(bout[0] + attache[0]) / 2, (bout[1] + attache[1]) / 2 + mou]
  const posee: Point = [mat - 0.25, 0.12]
  const c: Point = [tendue[0] + (posee[0] - tendue[0]) * chute, tendue[1] + (posee[1] - tendue[1]) * chute]
  const courbe = (k: number): Point => [
    bout[0] * (1 - k) ** 2 + 2 * c[0] * k * (1 - k) + attache[0] * k * k,
    Math.min(0.02, bout[1] * (1 - k) ** 2 + 2 * c[1] * k * (1 - k) + attache[1] * k * k),
  ]
  return cordon(courbe, 9, 0.12) + noeud(attache, 0.11)
}

/** Poussière sous ses pattes et derrière la pierre à chaque effort, puis quand le drapeau s'arrête. */
function nuages(d: Deroule, demi: number): Nuage[] {
  const efforts = PARTS.map((_, i) => i * duree('tire') + 0.06).flatMap((t) => [
    { t, x: positionBarza(d, t, demi) + 0.7, sens: 1, force: 0.85 },
    { t: t + 0.08, x: positionBarza(d, t + 0.08, demi) + 0.3, sens: 1, force: 0.6 },
    { t: t + 0.05, x: positionMat(d, t, demi) + 0.4, sens: 1, force: 0.7 },
  ])
  return [
    ...efforts,
    { t: d.cede + 0.08, x: positionMat(d, d.cede + 0.08, demi) + 0.5, sens: 1, force: 0.8 },
    { t: d.arret - 0.02, x: MAT_X - 0.5, sens: -1, force: 1.05 },
    { t: d.arret, x: MAT_X - 0.3, sens: -0.6, force: 0.8 },
    { t: d.arret + 0.02, x: MAT_X + 0.5, sens: 0.6, force: 0.6 },
  ]
}

/** Les efforts : la pierre racle, la corde grince de plus en plus haut. */
const EFFORT: Motif = {
  gain: 2.2,
  notes: PARTS.map((_, i): [number, number, number, number] => [47 + i * 2, i * duree('tire') + 0.02, 0.3, 0.5]),
  drums: PARTS.map((_, i): [number, number, number, number] => [38 + i * 2, i * duree('tire') + 0.02, 0.5, 0.16]),
  souffles: PARTS.map((_, i): [number, number, number, number, number] => [i * duree('tire'), 0.36, 420, 900 + 150 * i, 0.6]),
  glisses: PARTS.map((_, i): [number, number, number, number, number] => [i * duree('tire') + 0.03, 0.2, 52 + i * 3, 57 + i * 3, 0.28]),
}
/** La corde cède, le drapeau glisse, la pierre se cale. */
const CEDE: Motif = {
  gain: 2.4,
  notes: [[84, 0.02, 0.25, 0.3], [45, 0.34, 0.35, 0.5]],
  glisses: [[0, 0.3, 60, 86, 0.4]],
  souffles: [[0.02, 0.36, 600, 2400, 0.7]],
  drums: [[36, 0.34, 0.8, 0.22]],
  papier: [0.05, 0.36, 0.46],
}
/** « Voilà ! » : la toile claque, deux clochettes. */
const VOILA: Motif = { gain: 1.3, papier: [0], bells: [[93, 0.02, 0.22], [98, 0.12, 0.24, 1.4]], notes: [] }

export function drapeauScene(texte: string): Scene {
  const d = deroulerDrapeau()
  const image = mouvements(d)
  const flotte = lireImages(DRAPEAU, [{ nom: 'flotte', debut: 0, boucle: true }])
  return {
    charger: chargerDrapeau,
    gardees: 40,
    calques: [
      {
        cote: COTE_DRAPEAU, pixels: 540, milieu: [-PIED[0], -PIED[1]],
        pivot: `${50 + (100 * PIED[0]) / COTE_DRAPEAU}% ${50 + (100 * PIED[1]) / COTE_DRAPEAU}%`,
        image: flotte,
        pose: (t, demi) => ({ x: positionMat(d, t, demi), angle: inclinaison(d, t) }),
      },
      {
        cote: 7 * ECHELLE, pixels: 720, milieu: [0, -2.517 * ECHELLE], pivot: '50% 86%',
        image: (t) => image(Math.min(t, d.calme)),
        pose: (t, demi) => ({ x: positionBarza(d, t, demi) }),
      },
    ],
    dessous: (t, demi) => nuages(d, demi).map((n, i) => nuage(n, i, t)).join(''),
    dessus: (t, demi) => {
      // Une fois lâché, le bout tombe de l'endroit où était le bec.
      const prise = Math.min(t, d.lache)
      const [x, y] = ANCRES_DRAPEAU[image(prise)]
      return corde(d, t, demi, [positionBarza(d, prise, demi) + x * ECHELLE, (y - 2.517) * ECHELLE])
    },
    bulle: { texte, ouvre: d.bulle, y: -5, pointe: BARZA_X },
    sons: [
      { a: 0, motif: EFFORT },
      { a: d.cede, motif: CEDE },
      { a: d.voila + 0.1, motif: VOILA },
      { a: d.bulle - 0.08, motif: 'bulle' },
      { a: d.bulle - 0.05, motif: 'encouragement' },
    ],
    repos: d.calme + FLOTTE_ENCORE,
    fixe: d.calme,
  }
}
