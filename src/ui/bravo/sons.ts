// Sons de « Bravo ! » : coups d'ailes, le vent du tour, puis une petite mélodie de félicitations. Partition pure (voir intro/orchestre.ts).
// En ré majeur, comme la scène d'intro : le même air du salut, en plus vif.
import type { Repere } from '../intro/sons'
import type { Deroule } from './deroule'

/** Un coup d'aile : un souffle bref qui retombe. */
const aile = (at: number, vel: number): [number, number, number, number, number] => [at, 0.17, 950, 320, vel]

export function composer(d: Deroule): Repere[] {
  const tour = d.face - d.tour
  return [
    // Il monte : deux coups d'ailes et l'air qui file.
    { at: 0, voix: 'bruitage', motif: { gain: 3, notes: [], souffles: [aile(0.02, 0.6), aile(0.27, 0.65), [0, d.tour, 400, 1500, 0.28]] } },
    // Il tourne : le vent s'enroule autour de lui, un trait de țambal monte avec lui.
    {
      at: d.tour, voix: 'bruitage',
      motif: {
        gain: 2, notes: [],
        souffles: [[0, tour * 0.62, 500, 2300, 0.6], [tour * 0.5, tour * 0.7, 2100, 500, 0.45]],
        tambal: [62, 66, 69, 74, 78, 81].map((note, i) => [note, (i * tour) / 6.5, 0.2 + i * 0.03, 0.8]),
      },
    },
    // Il nous fait face : la mélodie, clochettes pour les étoiles.
    {
      at: d.face, voix: 'melodie',
      motif: {
        gain: 0.75,
        notes: [[74, 0, 0.36], [78, 0.13, 0.38], [81, 0.26, 0.42], [86, 0.42, 0.48, 1.8], [83, 0.72, 0.36], [81, 0.86, 0.38], [86, 1.06, 0.48, 3], [78, 1.06, 0.3, 3], [81, 1.06, 0.3, 3]],
        tambal: [[50, 0, 0.32, 1.6], [57, 0.26, 0.22, 1.4], [55, 0.42, 0.3, 1.6], [62, 0.56, 0.2, 1.4], [57, 0.72, 0.28, 1.4], [50, 1.06, 0.36, 2.4], [62, 1.06, 0.24, 2.4]],
        bells: [[98, 0.06, 0.18], [102, 0.2, 0.18], [105, 0.34, 0.16], [98, 1.12, 0.2, 1.6], [102, 1.26, 0.18, 1.6], [110, 1.4, 0.14, 2]],
      },
    },
    // La bulle s'ouvre, puis il claque du bec de joie, une fois l'air fini.
    { at: d.bulle, voix: 'bruitage', motif: { gain: 0.6, papier: [0], notes: [] } },
    { at: d.face + 1.75, voix: 'bruitage', motif: { gain: 0.6, notes: [], rafales: [{ at: 0, n: 3, rate: 12, f: 1900 }] } },
  ]
}
