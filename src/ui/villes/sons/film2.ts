// Sons du film 2 : le biscuit. Les instants sont ceux de l'animation 3D (villes-debloquees/films-src/film2.py).
import { br, me, ploc, pas, elan, poser, pousse, bulle, suivantes, etoiles, depart, rire, partition } from './commun'
import type { Note } from '../../../engine/sfx-motifs'
const T = [3.25, 3.38, 3.5, 3.62, 3.75, 3.88, 4.0, 4.12, 4.25]
export const SONS = partition(
  ploc(0.03, 0.9), elan(0.2, 0.6),
  me(0.2, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.22, 0.32], [78, 0.43, 0.35], [81, 0.65, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.43, 0.18, 1.5], [50, 0.65, 0.34, 2], [62, 0.65, 0.24, 2]] }),
  poser(0.85), pousse(1.15, [0, 0.12, 0.21]),
  // La plume est cassée : un froissement, une phrase qui retombe.
  br(1.6, { gain: 0.8, notes: [], papier: [0, 0.35] }),
  me(1.75, { gain: 1.05, notes: [[78, 0, 0.28, 1.6], [76, 0.35, 0.23], [74, 0.55, 0.24, 1.6], [73, 0.9, 0.22, 2]], tambal: [[47, 0, 0.24, 1.8], [54, 0.3, 0.15, 1.6], [57, 0.9, 0.18, 2]] }),
  br(3.0, { gain: 0.6, notes: [], papier: [0], souffles: [[0, 0.2, 900, 400, 0.2]] }),
  // Une note de bois par trace, de plus en plus haut.
  br(T[0], { notes: T.map((t, i): Note => [[62, 64, 66, 69, 71, 74, 76, 78, 81][i], t - T[0], 0.24 + i * 0.012, 0.5]), drums: T.map((t) => [50, t - T[0], 0.2, 0.05]) }),
  bulle(4.75), br(4.72, { notes: [[78, 0, 0.32, 0.5], [86, 0.1, 0.4, 1.2]], bells: [[98, 0.1, 0.18, 1.4]] }),
  me(5.0, { gain: 0.95, notes: [[74, 0, 0.3], [78, 0.2, 0.32], [76, 0.4, 0.3], [79, 0.6, 0.32], [78, 0.8, 0.32], [81, 1.0, 0.36, 1.6]], tambal: [[50, 0, 0.22, 1.2], [57, 0.4, 0.18, 1.2], [55, 0.8, 0.2, 1.4], [57, 1.0, 0.2, 1.4]] }),
  elan(6.5, 0.3), pas(6.55, 1.05, 6, 0.2),
  me(6.6, { gain: 0.9, notes: [[69, 0, 0.28], [71, 0.17, 0.28], [74, 0.34, 0.3], [76, 0.51, 0.3], [78, 0.68, 0.32], [79, 0.85, 0.32]], tambal: [[50, 0, 0.22, 1], [57, 0.34, 0.2, 1], [55, 0.68, 0.22, 1]] }),
  pousse(6.95, [0, 0.27, 0.34], 5),
  // Le biscuit : surprise, puis il éclate de rire.
  br(7.88, { notes: [[78, 0, 0.3, 0.5], [85, 0.09, 0.36, 0.9]] }), br(8.2, { gain: 0.4, notes: [], rafales: [{ at: 0, n: 3, rate: 22, f: 1100 }] }),
  // « C'est mon frère qui l'a mangé ! » : l'air monte, fier de lui.
  bulle(8.6), me(8.75, { gain: 0.85, notes: [[74, 0, 0.28], [76, 0.2, 0.28], [78, 0.4, 0.32], [81, 0.7, 0.34, 1.4]], tambal: [[50, 0, 0.2, 1.2], [57, 0.4, 0.18, 1.2], [62, 0.7, 0.2, 1.6]] }),
  rire(10.05), me(10.2, { gain: 0.8, notes: [], tambal: [[62, 0, 0.24, 1], [66, 0.14, 0.22, 1], [69, 0.28, 0.24, 1], [74, 0.42, 0.26, 1.6]] }),
  suivantes(11.02), elan(11.1, 0.35), pas(11.17, 0.82, 6, 0.26), depart(11.15, 1.18), ploc(12.33, 1.1, 2), etoiles(12.55),
)
