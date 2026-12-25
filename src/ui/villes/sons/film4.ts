// Sons du film 4 : le dessin. Les instants sont ceux de l'animation 3D (villes-debloquees/films-src/film4.py).
import { br, me, ploc, pas, elan, poser, pousse, bulle, suivantes, etoiles, depart, partition } from './commun'
import type { Note } from '../../../engine/sfx-motifs'
// Pluie : petites gouttes de bois, tirage fixe.
const hasard = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()
const gouttes = Array.from({ length: 46 }, (_, i): Note => [[86, 88, 90, 93, 95, 98][Math.floor(hasard() * 6)], i * 0.066 + hasard() * 0.05, 0.05 + 0.06 * hasard(), 0.15])
export const SONS = partition(
  ploc(0.03, 0.9), elan(0.2, 0.6),
  me(0.2, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.22, 0.32], [78, 0.43, 0.35], [81, 0.65, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.43, 0.18, 1.5], [50, 0.65, 0.34, 2], [62, 0.65, 0.24, 2]] }),
  poser(0.85), pousse(1.2, [0], -5),
  // Tonnerre au loin, puis la pluie.
  br(1.5, { gain: 1.2, notes: [], drums: [[28, 0, 0.6, 0.7], [31, 0.16, 0.4, 0.6], [26, 0.34, 0.45, 0.9]], souffles: [[0, 1, 260, 120, 0.35]] }),
  br(1.75, { gain: 1.1, notes: gouttes, souffles: [[0, 1.4, 2400, 2600, 0.12], [1.2, 1.4, 2600, 2400, 0.12], [2.3, 0.9, 2400, 1500, 0.1]] }),
  br(1.92, { notes: [[69, 0, 0.3, 0.4], [65, 0.1, 0.28, 0.6]], rafales: [{ at: 0.3, n: 4, rate: 18, f: 1700 }] }),
  // Un champignon pousse : il court dessous et s'ébroue.
  br(2.3, { gain: 1.4, notes: [], glisses: [[0, 0.45, 45, 74, 0.45]], drums: [[36, 0.42, 0.5, 0.2]] }), elan(2.6, 0.25), pas(2.65, 0.62, 6, 0.22),
  br(3.6, { gain: 1.8, notes: [], souffles: Array.from({ length: 6 }, (_, i) => [i * 0.11, 0.09, 1200, 700, 0.34] as [number, number, number, number, number]), papier: [0.1, 0.4] }),
  // La pluie cesse, le ciel s'éclaire.
  br(5.05, { notes: [[93, 0, 0.1, 0.3], [90, 0.3, 0.09, 0.3]], bells: [[86, 0.55, 0.16, 1.6], [93, 0.67, 0.14, 1.8]] }),
  bulle(5.55), br(5.5, { notes: [[78, 0, 0.32, 0.5], [86, 0.1, 0.4, 1.2]] }),
  // La mélodie, à deux voix : eux deux.
  me(5.7, { gain: 1, notes: [[74, 0, 0.32, 1.4], [66, 0, 0.2, 1.4], [78, 0.3, 0.32, 1.4], [69, 0.3, 0.2, 1.4], [81, 0.6, 0.34, 1.8], [73, 0.6, 0.2, 1.8], [79, 1.05, 0.3, 1.4], [71, 1.05, 0.2, 1.4], [78, 1.35, 0.3, 2.2], [69, 1.35, 0.2, 2.2]], tambal: [[50, 0, 0.24, 1.8], [57, 0.6, 0.2, 1.6], [55, 1.05, 0.22, 1.8], [50, 1.5, 0.22, 2]] }),
  pas(7.17, 0.35, 3, 0.12),
  // La craie frotte, le cœur se referme sur une clochette.
  br(7.68, { gain: 1.5, notes: [], souffles: [[0, 0.22, 2600, 3400, 0.22], [0.26, 0.2, 3400, 2500, 0.22], [0.5, 0.2, 2500, 3300, 0.22], [0.74, 0.22, 3300, 2600, 0.22]], papier: [0.05, 0.3, 0.55, 0.8] }),
  br(8.67, { notes: [[78, 0, 0.3, 1.2], [81, 0.02, 0.3, 1.2], [86, 0.12, 0.34, 1.8]], bells: [[98, 0.05, 0.2, 1.8], [102, 0.18, 0.18, 2]] }),
  suivantes(9.42), elan(9.5, 0.35), pas(9.58, 0.77, 6, 0.26), depart(9.55, 1.13), ploc(10.68, 1.1, 2), etoiles(10.9),
)
