// Sons de « Bienvenue dans Plus » : le son « Étoile ! » de l'appli (déjà validé : propulsion, fanfare, clochettes) lancé à 0,5 s,
// dont le choc tombe pile sur l'explosion (1,42 s plus tard). On y ajoute le grondement de l'explosion, deux petits chocs à
// l'arrivée sur les nuages et des clochettes en ré majeur pour finir. Partition pure (voir intro/orchestre.ts).
import { MOTIFS } from '../../../engine/sfx-motifs'
import type { Repere } from '../../intro/sons'
import { T } from './deroule'

/** Clochettes de fin : ré majeur, comme la fanfare. */
const CLOCHETTES = [74, 78, 81, 86, 90, 93, 98]

export function composer(): Repere[] {
  return [
    { at: T.fend, voix: 'melodie', motif: MOTIFS.etoile },
    {
      at: T.boum, voix: 'bruitage',
      motif: {
        gain: 2,
        notes: [],
        drums: [[36, 0, 1, 1.2]],
        souffles: [[0, 1.2, 2600, 300, 0.5]],
        papier: [0, 0.12, 0.3],
      },
    },
    { at: T.sol, voix: 'bruitage', motif: { gain: 2, notes: [], drums: [[40, 0, 0.8, 0.3]], papier: [0] } },
    { at: T.danse - 0.09, voix: 'bruitage', motif: { gain: 1.6, notes: [], drums: [[40, 0, 0.6, 0.25]] } },
    {
      at: 5.35, voix: 'bruitage',
      motif: { gain: 1.4, notes: [], bells: CLOCHETTES.map((note, i): [number, number, number, number] => [note + 12, i * 0.11, 0.3, 2]) },
    },
  ]
}
