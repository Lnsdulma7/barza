// Sons du film 7 : l’ombre. Les instants sont ceux de l'animation 3D (villes-debloquees/films-src/film7.py).
import { br, me, ploc, pas, elan, poser, pousse, bulle, suivantes, etoiles, depart, partition } from './commun'
import type { Note } from '../../../engine/sfx-motifs'
const T = [8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8]
export const SONS = partition(
  ploc(0.03, 0.9), elan(0.2, 0.6),
  me(0.2, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.22, 0.32], [78, 0.43, 0.35], [81, 0.65, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.43, 0.18, 1.5], [50, 0.65, 0.34, 2], [62, 0.65, 0.24, 2]] }),
  poser(0.85), pousse(1.2, [0, 0.14, 0.28]),
  // Le fil d'or scintille, puis lui échappe en glissant.
  br(1.65, { gain: 0.9, notes: [], bells: [[90, 0, 0.16, 1.2], [93, 0.12, 0.14, 1.2], [98, 0.24, 0.14, 1.4]] }),
  br(2.5, { gain: 1.1, notes: [], glisses: [[0, 0.35, 70, 90, 0.2], [0.45, 0.4, 74, 92, 0.12]], souffles: [[0, 0.4, 700, 2200, 0.2]] }),
  pas(3.1, 1.6, 7, 0.24),
  me(3.05, { gain: 0.95, notes: [[74, 0, 0.28], [78, 0.23, 0.28], [81, 0.46, 0.3], [78, 0.69, 0.28], [83, 0.92, 0.32], [81, 1.15, 0.3], [85, 1.38, 0.32], [86, 1.65, 0.34, 1.6]], tambal: [[50, 0, 0.24, 1], [57, 0.46, 0.2, 1], [55, 0.92, 0.24, 1], [57, 1.38, 0.22, 1]] }),
  pousse(4.1, [0], -7), ploc(4.75, 0.7, -5),
  // L'ombre : une note grave qui tremble, puis l'espoir.
  me(4.75, { gain: 1, notes: [[78, 0.35, 0.3, 1.4], [81, 0.5, 0.34, 2]], tambal: [[43, 0, 0.28, 2.4], [55, 0.35, 0.18, 2]] }),
  bulle(5.35), br(5.4, { gain: 0.9, notes: [], rafales: [{ at: 0, n: 8, rate: 17, f: 1500 }, { at: 0.62, n: 6, rate: 17, f: 1500 }] }),
  pas(6.45, 0.75, 5, 0.12, 12), pas(6.5, 0.66, 3, 0.24),
  br(6.45, { gain: 1.2, notes: [], souffles: [[0, 0.7, 1300, 350, 0.24]] }),
  me(7.2, { gain: 1, notes: [[78, 0, 0.26, 1.6], [76, 0.3, 0.2, 1.2], [74, 0.6, 0.24, 2.2]], tambal: [[47, 0, 0.24, 2], [54, 0.3, 0.15, 2], [59, 0.6, 0.17, 2.2]] }),
  // Le fil repart, les traces suivent, il neige.
  br(7.8, { gain: 1, notes: [], glisses: [[0, 0.9, 72, 88, 0.14]], bells: [[93, 0.1, 0.12, 1.2], [98, 0.5, 0.12, 1.4]] }),
  br(T[0], { notes: T.map((t, i): Note => [[62, 66, 69, 71, 74, 78, 81][i], t - T[0], 0.22 + i * 0.014, 0.5]), drums: T.map((t) => [50, t - T[0], 0.18, 0.05]) }),
  suivantes(8.97), elan(9.05, 0.35), pas(9.13, 1.05, 8, 0.26), depart(9.05, 1.48), ploc(10.53, 1.1, 2), etoiles(10.75),
  br(11.0, { gain: 0.6, notes: [], bells: [[102, 0, 0.1, 1.6], [105, 0.4, 0.09, 1.6], [110, 0.9, 0.08, 1.8]] }),
)
