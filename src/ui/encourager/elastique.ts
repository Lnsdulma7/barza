// Scène 2, « Le saut à l'élastique » (demande de Léo, 2026-12-24) : Barza tombe du haut de l'écran, tête en bas, pendu par les
// pattes ; il rebondit en vrille, nous découvre, nous encourage, puis l'élastique le remporte. Il ne reste que le bout du cordon.
import type { Motif } from '../../engine/sfx-motifs'
import { facette, type Point } from '../film/papier'
import { borne, doux, FPS, lecture } from '../film/temps'
import { cordon, noeud } from './corde'
import { ANCRES_ELASTIQUE, chargerElastique, ELASTIQUE } from './images'
import { boucles, lireImages, type Scene } from './scene'

/** Taille de Barza par rapport au modèle : pendu, il lui faut toute la hauteur. */
const ECHELLE = 0.9
/** Milieu de l'image au repos : sa huppe s'arrête au-dessus de la bulle. */
const REPOS_Y = -4.05
/** Point d'attache du cordon, au-dessus de tous les écrans. */
const PLAFOND = -15
const LECTURE_MIN = 1.9
/** Le ressort : élan au bout de la chute, amortissement, pulsation (une demi-période = 0,28 s, voir `rebond` dans elastique.py). */
const RESSORT = { elan: 3, amorti: 2.3, pulsation: Math.PI / 0.28 }
const CHUTE_DEPUIS = 10
/** Assez haut pour quitter aussi les très grands écrans. */
const ENVOL = 13
const DUREE_REMONTEE = 0.26
/** Descente avant de repartir : l'élastique se tend. */
const TENSION = 0.75

const duree = (nom: keyof typeof ELASTIQUE) => ELASTIQUE[nom][1] / FPS

export function deroulerElastique(texte: string) {
  const rebond = duree('chute')
  const tiens = rebond + duree('rebond')
  const bulle = tiens + 0.1
  const signe = tiens + duree('tiens')
  const oups = signe + boucles(bulle + lecture(texte, LECTURE_MIN) - signe, duree('signe')) * duree('signe')
  const file = oups + duree('oups')
  const parti = file + DUREE_REMONTEE
  return { rebond, tiens, bulle, signe, oups, file, parti, bout: parti + 0.1 }
}
export type DerouleElastique = ReturnType<typeof deroulerElastique>

/** Écart de Barza avec sa hauteur de repos. */
export function hauteurElastique(d: DerouleElastique, t: number): number {
  if (t < d.rebond) return -CHUTE_DEPUIS * (1 - (t / d.rebond) ** 1.7)
  const { elan, amorti, pulsation } = RESSORT
  const dt = t - d.rebond
  const ressort = elan * Math.exp(-amorti * dt) * Math.sin(pulsation * dt)
  const remontee = borne((t - d.file) / DUREE_REMONTEE)
  return ressort + TENSION * doux((t - d.oups) / (d.file - d.oups)) - (ENVOL + TENSION) * remontee ** 1.8
}

/** Balancement, en degrés, autour du point d'attache. */
const balancement = (d: DerouleElastique, t: number) => 1.6 * doux((t - d.rebond) / 0.6) * Math.sin((t - d.tiens) * 2.6)

/** Place d'un point de l'image (depuis son milieu) à l'écran, balancement compris. */
function placer(d: DerouleElastique, t: number, [px, py]: Point): Point {
  const y = REPOS_Y + hauteurElastique(d, t)
  const a = (balancement(d, t) * Math.PI) / 180
  // Il se balance au bout du cordon : l'image entière glisse et tourne du même angle.
  const x = -Math.sin(a) * (y - PLAFOND)
  return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]
}

const imageDe = (d: DerouleElastique) => lireImages(ELASTIQUE, [
  { nom: 'chute', debut: 0 }, { nom: 'rebond', debut: d.rebond }, { nom: 'tiens', debut: d.tiens },
  { nom: 'signe', debut: d.signe, boucle: true }, { nom: 'oups', debut: d.oups }, { nom: 'file', debut: d.file, boucle: true },
])

function elastique(d: DerouleElastique, t: number, cheville: Point): string {
  if (t >= d.parti) return bout(d, t)
  const [x, y] = placer(d, t, cheville)
  // Tendu, il s'affine.
  const largeur = 0.2 * Math.sqrt(6.5 / Math.max(2, y - PLAFOND))
  return cordon((k) => [x * k, PLAFOND + (y - PLAFOND) * k], 28, largeur) + noeud([x, y + 0.02], 0.36)
}

/** Un pompon de mărțișor : un éventail de brins pliés, liés en haut. */
function pompon([x, y]: Point, angle: number, clair: boolean): string {
  const couleurs = clair ? ['#dcc6a8', '#f7ead6', '#ead8bd'] : ['#a8322f', '#d24b44', '#b83a35']
  const vers = (a: number, longueur: number): Point => [x + Math.sin(angle + a) * longueur, y + Math.cos(angle + a) * longueur]
  const brins = [-2, -1, 0, 1, 2].map((i) =>
    facette([[x, y], vers(i * 0.24 - 0.13, 0.4), vers(i * 0.24, 0.46), vers(i * 0.24 + 0.13, 0.4)], couleurs[(i + 3) % 3], 0.012))
  return brins.join('') + facette([vers(-1.2, 0.1), vers(-0.5, 0.14), vers(0.5, 0.14), vers(1.2, 0.1), vers(Math.PI, 0.05)], couleurs[0], 0.02)
}

/** Après son départ, le bout du cordon retombe et se balance : un mărțișor, ses deux pompons au bout. */
function bout(d: DerouleElastique, t: number): string {
  const dt = t - d.bout
  if (dt <= 0) return ''
  const y = -5.6 - 5.5 * Math.exp(-3.2 * dt) * Math.cos(8 * dt)
  const x = 0.75 * Math.exp(-0.75 * dt) * Math.sin(4.2 * dt)
  const droite = cordon((k) => [x * k ** 1.6, PLAFOND + (y - PLAFOND) * k], 24, 0.17)
  // Les pompons traînent un peu derrière le cordon.
  const retard = 0.5 * Math.exp(-0.75 * dt) * Math.sin(4.2 * dt - 0.7)
  const fil = (angle: number, longueur: number, clair: boolean) => {
    const fin: Point = [x + Math.sin(angle) * longueur, y + Math.cos(angle) * longueur]
    return cordon((k) => [x + (fin[0] - x) * k, y + (fin[1] - y) * k], 3, 0.09) + pompon(fin, angle * 0.6, clair)
  }
  return droite + fil(retard - 0.42, 0.4, true) + fil(retard + 0.3, 0.72, false) + noeud([x, y], 0.13)
}

/** L'air siffle, l'élastique se tend et le renvoie (trois « boing » de plus en plus doux). */
const SAUT: Motif = {
  gain: 2.4,
  souffles: [[0, 0.5, 2600, 500, 0.5], [0.62, 0.4, 500, 1500, 0.3]],
  glisses: [[0, 0.42, 93, 70, 0.26], [0.44, 0.2, 48, 69, 0.6], [0.98, 0.18, 50, 66, 0.38], [1.5, 0.16, 52, 64, 0.22]],
  drums: [[43, 0.46, 0.4, 0.16]],
  papier: [0.05, 0.56, 1.05],
  notes: [],
}
/** L'élastique grince en se tendant, puis « fiou » : il file. */
const depart = (tension: number): Motif => ({
  gain: 2.4,
  notes: [[60, 0, 0.2, 0.3]],
  glisses: [[0, tension, 57, 48, 0.3], [tension, 0.34, 55, 96, 0.45]],
  souffles: [[tension, 0.5, 500, 4400, 0.75]],
  papier: [tension],
})
/** Le bout du cordon retombe. */
const RETOMBE: Motif = { gain: 1.6, glisses: [[0.1, 0.14, 62, 72, 0.3], [0.5, 0.12, 64, 70, 0.16]], notes: [] }

export function elastiqueScene(texte: string): Scene {
  const d = deroulerElastique(texte)
  const image = imageDe(d)
  return {
    charger: chargerElastique,
    gardees: 30,
    calques: [{
      cote: 7 * ECHELLE, pixels: 720, milieu: [0, 0], pivot: '50% 50%', image,
      pose: (t) => {
        const [x, y] = placer(d, t, [0, 0])
        return { x, y, angle: balancement(d, t) }
      },
    }],
    // Suspendu, il n'a pas besoin de sol : une ombre se lirait comme celle de la bulle.
    dessous: () => '',
    dessus: (t) => {
      const [x, y] = ANCRES_ELASTIQUE[image(t)]
      return elastique(d, t, [x * ECHELLE, y * ECHELLE])
    },
    bulle: { texte, ouvre: d.bulle, ferme: d.oups, y: -1.35, dessous: true, pointe: 0 },
    sons: [
      { a: 0, motif: SAUT },
      { a: d.bulle - 0.08, motif: 'bulle' },
      { a: d.bulle - 0.05, motif: 'encouragement' },
      { a: d.oups, motif: depart(d.file - d.oups) },
      { a: d.bout, motif: RETOMBE },
    ],
    repos: d.bout + 5,
    fixe: d.signe,
  }
}
