// Sons du film 6 : l’écho. Les instants sont ceux de l'animation 3D (villes-debloquees/films-src/film6.py).
import { br, me, ploc, pas, elan, poser, pousse, bulle, suivantes, etoiles, depart, partition } from './commun'
import type { Note } from '../../../engine/sfx-motifs'
const T = [9.2, 9.34, 9.48, 9.62]
export const SONS = partition(
  ploc(0.03, 0.9), elan(0.2, 0.6),
  me(0.2, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.22, 0.32], [78, 0.43, 0.35], [81, 0.65, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.43, 0.18, 1.5], [50, 0.65, 0.34, 2], [62, 0.65, 0.24, 2]] }),
  poser(0.85), pousse(1.22, [0, 0.12, 0.24, 0.36]),
  bulle(2.75),
  // L'appel : un cri de claquements, puis son écho de l'autre côté.
  br(2.8, { gain: 1, notes: [], rafales: [{ at: 0, n: 9, rate: 17, f: 1300 }] }),
  br(3.75, { gain: 0.3, notes: [], rafales: [{ at: 0, n: 8, rate: 17, f: 1300 }] }),
  me(2.75, { gain: 1.05, notes: [[74, 0, 0.36, 1.2], [81, 0.2, 0.42, 2], [74, 0.98, 0.12, 1.2], [81, 1.18, 0.14, 1.8]], tambal: [[50, 0, 0.26, 2], [57, 0.2, 0.2, 2]] }),
  // La petite voix qui répond : plus aiguë, plus douce, ses propres notes.
  br(4.6, { gain: 0.65, notes: [], rafales: [{ at: 0, n: 6, rate: 21, f: 2300 }] }), bulle(4.62),
  me(4.6, { gain: 1, notes: [[86, 0, 0.26, 1.2], [93, 0.18, 0.3, 2]], bells: [[93, 0.18, 0.1, 1.4]] }),
  br(5.02, { gain: 1.5, notes: [], souffles: [[0, 0.16, 900, 320, 0.3], [0.32, 0.16, 900, 320, 0.26]] }),
  me(4.98, { gain: 1, notes: [[78, 0, 0.3], [81, 0.16, 0.32], [86, 0.32, 0.36, 1.8]], tambal: [[50, 0, 0.26, 2], [57, 0.16, 0.2, 2], [62, 0.32, 0.22, 2]] }),
  // Il traverse d'un vol.
  br(6.05, { gain: 2, notes: [], souffles: [[0, 0.2, 900, 300, 0.4], [0.32, 0.2, 900, 300, 0.38], [0.64, 0.2, 900, 300, 0.32]] }),
  me(6.0, { gain: 0.95, notes: [[69, 0, 0.26], [74, 0.25, 0.28], [78, 0.5, 0.3], [81, 0.75, 0.32], [86, 1.05, 0.34, 1.8]], tambal: [[50, 0, 0.22, 1.6], [57, 0.5, 0.18, 1.6], [50, 1.05, 0.28, 2]] }),
  poser(7.05), pousse(7.4, [0, 0.14]),
  // Le lit vide, encore tiède.
  me(7.75, { gain: 1, notes: [[78, 0, 0.24, 2], [76, 0.5, 0.2, 1.4], [73, 0.9, 0.24, 2.4]], tambal: [[47, 0, 0.22, 2], [54, 0.5, 0.15, 2], [57, 0.9, 0.16, 2.4]] }),
  br(T[0], { notes: T.map((t, i): Note => [[69, 74, 78, 81][i], t - T[0], 0.26 + i * 0.02, 0.6]), drums: T.map((t) => [50, t - T[0], 0.18, 0.05]) }),
  suivantes(9.65), elan(10.0, 0.35), pas(10.08, 0.48, 3, 0.26), depart(9.9, 1.05), ploc(10.95, 1.1, 2), etoiles(11.15),
)
