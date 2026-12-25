// Sons du film 5 : les cigognes. Les instants sont ceux de l'animation 3D (villes-debloquees/films-src/film5.py).
import { br, me, ploc, pas, elan, poser, pousse, bulle, suivantes, etoiles, depart, partition } from './commun'
import type { Note } from '../../../engine/sfx-motifs'
const T = [8.35, 8.46, 8.57, 8.68, 8.79, 8.9, 9.01]
const ailes = Array.from({ length: 12 }, (_, i) => [i * 0.23, 0.16, 800, 340, 0.12 + 0.2 * Math.sin((Math.PI * (i + 1)) / 13)] as [number, number, number, number, number])
const tinte = (at: number, v: number) => br(at, { notes: [], bells: [[93, 0, 0.3 * v, 1.6], [98, 0.03, 0.22 * v, 1.4], [93, 0.1, 0.12 * v, 1.2]] })
export const SONS = partition(
  ploc(0.03, 0.9), elan(0.2, 0.6),
  me(0.2, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.22, 0.32], [78, 0.43, 0.35], [81, 0.65, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.43, 0.18, 1.5], [50, 0.65, 0.34, 2], [62, 0.65, 0.24, 2]] }),
  poser(0.85), pousse(1.15, [0, 0.12, 0.24]),
  // La volée passe : ailes, claquements de bec.
  br(1.75, { gain: 1.9, notes: [], souffles: ailes }), br(2.3, { gain: 0.45, notes: [], rafales: [{ at: 0, n: 6, rate: 15, f: 1500 }, { at: 0.62, n: 7, rate: 16, f: 1350 }, { at: 1.4, n: 5, rate: 15, f: 1600 }] }),
  me(1.9, { gain: 0.95, notes: [[74, 0, 0.26, 1.8], [78, 0.5, 0.28, 1.8], [81, 1.0, 0.3, 2]], tambal: [[50, 0, 0.22, 2], [57, 0.5, 0.18, 2], [62, 1.0, 0.2, 2]] }),
  // Il bat des ailes, prêt à partir, puis renonce.
  br(3.3, { gain: 2.2, notes: [], souffles: [[0, 0.18, 900, 320, 0.42], [0.33, 0.18, 900, 320, 0.4], [0.66, 0.2, 800, 260, 0.28]] }),
  bulle(2.05), bulle(5.0),
  me(4.35, { gain: 1.05, notes: [[78, 0, 0.28, 2], [76, 0.55, 0.22, 1.4], [74, 0.85, 0.26, 2], [73, 1.35, 0.23, 1.6], [74, 1.7, 0.26, 2.8]], tambal: [[47, 0, 0.24, 2], [54, 0.5, 0.15, 2], [59, 0.85, 0.17, 2], [57, 1.35, 0.17, 1.8], [50, 1.7, 0.24, 2.6], [57, 1.9, 0.16, 2]] }),
  // Le grelot de Cocor : trois tintements, de plus en plus doux, sans réponse.
  tinte(7.1, 1), tinte(7.47, 0.8), tinte(7.84, 0.6),
  br(T[0], { notes: T.map((t, i): Note => [[62, 66, 69, 71, 74, 78, 81][i], t - T[0], 0.24 + i * 0.014, 0.5]), bells: T.filter((_, i) => i % 2 === 0).map((t): Note => [93, t - T[0], 0.07, 0.8]), drums: T.map((t) => [50, t - T[0], 0.18, 0.05]) }),
  suivantes(9.22), elan(9.3, 0.35), pas(9.38, 0.77, 5, 0.26), depart(9.35, 1.13), ploc(10.48, 1.1, 2), etoiles(10.7),
)
