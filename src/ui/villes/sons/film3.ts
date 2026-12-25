// Sons du film 3 : l’épouvantail. Les instants sont ceux de l'animation 3D (villes-debloquees/films-src/film3.py).
import { br, me, ploc, pas, elan, poser, pousse, bulle, suivantes, etoiles, depart, partition } from './commun'
import type { Note } from '../../../engine/sfx-motifs'
const T = [8.75, 8.87, 8.99, 9.11, 9.23, 9.35, 9.47, 9.59]
export const SONS = partition(
  ploc(0.03, 0.9), elan(0.2, 0.6),
  me(0.2, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.22, 0.32], [78, 0.43, 0.35], [81, 0.65, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.43, 0.18, 1.5], [50, 0.65, 0.34, 2], [62, 0.65, 0.24, 2]] }),
  poser(0.85), pousse(1.12, [0, 0.13, 0.26, 0.45]),
  // « Cocor ? » : deux notes qui montent, comme une question.
  bulle(2.05), me(2.1, { gain: 1, notes: [[74, 0, 0.3, 0.8], [81, 0.26, 0.34, 1.6]], tambal: [[50, 0, 0.18, 1.4], [57, 0.26, 0.18, 1.6]] }),
  // Une écharpe bleue ! Deux bonds de joie, le tambourin s'emballe.
  br(3.17, { notes: [[78, 0, 0.32, 0.5], [85, 0.09, 0.38, 0.9], [81, 0.34, 0.3, 0.5], [88, 0.43, 0.36, 0.9]], rafales: [{ at: 0.1, n: 2, rate: 14, f: 2100 }] }),
  me(4.05, { gain: 1, notes: [[74, 0, 0.34], [76, 0.14, 0.32], [78, 0.28, 0.34], [81, 0.42, 0.36], [79, 0.56, 0.34]], tambal: [[50, 0, 0.28, 1], [57, 0.14, 0.2, 1], [62, 0.28, 0.24, 1], [57, 0.42, 0.2, 1], [55, 0.56, 0.26, 1]] }),
  br(4.05, { notes: [], drums: Array.from({ length: 13 }, (_, i) => [55 + (i % 3 ? 5 : 0), i * 0.14, i % 3 ? 0.14 : 0.28, 0.06] as [number, number, number, number]) }), pas(4.15, 0.6, 5, 0.22),
  // Une note par marche.
  br(5.08, { notes: [[83, 0, 0.36, 0.8], [86, 0.33, 0.38, 0.8], [90, 0.66, 0.42, 1.6]], drums: [[48, 0, 0.35, 0.08], [50, 0.33, 0.35, 0.08], [53, 0.66, 0.4, 0.1]] }),
  // Le vent le retourne : grincement, puis la joie dégringole.
  br(6.15, { gain: 2.2, notes: [], souffles: [[0, 0.7, 500, 1500, 0.5]], rafales: [{ at: 0.14, n: 7, rate: 26, f: 700 }] }),
  br(6.52, { gain: 1.3, notes: [[78, 0.02, 0.3, 0.4], [74, 0.12, 0.28, 0.4], [70, 0.22, 0.26, 0.4], [65, 0.34, 0.26, 0.9]], glisses: [[0, 0.5, 80, 57, 0.28]] }),
  bulle(7.05),
  me(7.15, { gain: 1.05, notes: [[78, 0, 0.26, 1.8], [76, 0.42, 0.22], [74, 0.58, 0.24, 1.8], [71, 1.0, 0.22, 2.2]], tambal: [[47, 0, 0.24, 1.8], [54, 0.4, 0.15, 1.6], [59, 0.8, 0.16, 2]] }),
  br(T[0], { notes: T.map((t, i): Note => [[62, 64, 66, 69, 71, 74, 76, 78][i], t - T[0], 0.22 + i * 0.014, 0.5]), drums: T.map((t) => [50, t - T[0], 0.18, 0.05]) }),
  br(9.7, { notes: [[78, 0, 0.3, 0.5], [83, 0.1, 0.34, 0.8]] }),
  br(10.07, { notes: [[86, 0, 0.3, 0.6], [81, 0.24, 0.3, 0.6], [78, 0.5, 0.32, 0.8]], drums: [[53, 0, 0.32, 0.08], [50, 0.24, 0.32, 0.08], [48, 0.5, 0.36, 0.1]] }),
  suivantes(10.57), elan(10.63, 0.35), pas(10.72, 0.63, 5, 0.26), depart(10.68, 1.0), ploc(11.68, 1.1, 2), etoiles(11.9),
)
