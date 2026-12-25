// Bruitages partagés des films des villes (« Ta route »). Partition pure, jouée par intro/orchestre.ts.
// Mélodies en ré majeur (l'air du salut), si mineur pour la tristesse.
import type { Repere } from '../../intro/sons'
import type { Motif, Note } from '../../../engine/sfx-motifs'
type Quatre = [number, number, number, number]
export const br = (at: number, motif: Motif): Repere => ({ at, voix: 'bruitage', motif })
export const me = (at: number, motif: Motif): Repere => ({ at, voix: 'melodie', motif })
/** Une tache de peinture qui s'écrase. */
export const ploc = (at: number, v = 1, h = 0) => br(at, { gain: 1.5, notes: [[62 + h, 0.05, 0.12 * v, 0.3]], drums: [[41 + h, 0, 0.5 * v, 0.14]], glisses: [[0, 0.1, 57 + h, 45 + h, 0.42 * v], [0.09, 0.1, 62 + h, 79 + h, 0.24 * v]] })
/** `n` pas entre `at` et `at + d`. */
export const pas = (at: number, d: number, n: number, v: number, h = 0) => br(at, { notes: Array.from({ length: n }, (_, k): Note => [57 + h + (k % 2) * 3, ((k + 0.5) * d) / n, v, 0.2]), drums: Array.from({ length: n }, (_, k): Quatre => [52 + h + (k % 2) * 3, ((k + 0.5) * d) / n, v, 0.06]) })
/** Il s'élance dans l'air. */
export const elan = (at: number, d = 0.4, v = 0.42) => br(at, { gain: 2, notes: [], souffles: [[0, d, 450, 1700, v]], glisses: [[0, d * 0.7, 62, 76, 0.1]] })
/** Il se pose, la peinture gicle. */
export const poser = (at: number) => [ploc(at, 1.35, -3), br(at + 0.03, { gain: 1.4, notes: [], papier: [0], souffles: [[0, 0.5, 300, 1500, 0.3]] })]
/** Le décor pousse : un « pop » par objet. */
export const pousse = (at: number, ds: number[], h = 0) => br(at, { gain: 0.9, notes: ds.map((d, i): Note => [[62, 69, 74, 78, 81, 86][i % 6] + h, d, 0.22, 0.4]), glisses: ds.map((d, i) => [d, 0.13, 50 + i * 4 + h, 64 + i * 4 + h, 0.22] as [number, number, number, number, number]) })
export const bulle = (at: number) => br(at, { gain: 0.6, papier: [0], notes: [] })
/** Trois taches de la couleur suivante. */
export const suivantes = (at: number) => [ploc(at, 1.1, 5), ploc(at + 0.26, 0.6, 9), ploc(at + 0.36, 0.45, 12), ploc(at + 0.44, 0.4, 14)]
export const etoiles = (at: number) => br(at, { notes: [], bells: [[98, 0, 0.2, 1.6], [102, 0.13, 0.18, 1.6], [105, 0.26, 0.16, 2], [110, 0.7, 0.12, 2]] })
/** Course joyeuse vers la ville suivante : `c` = durée de la course jusqu'à l'atterrissage, l'accord tombe dessus. */
export const depart = (at: number, c: number): Repere => {
  const p = c / 6
  return me(at, {
    gain: 1.05,
    notes: [[74, 0, 0.36], [78, p, 0.38], [81, 2 * p, 0.42], [78, 3 * p, 0.36], [81, 4 * p, 0.42], [83, 5 * p, 0.44], [86, c, 0.5, 3], [81, c, 0.3, 3], [78, c, 0.3, 3], [81, c + 0.6, 0.3], [83, c + 0.78, 0.3], [86, c + 0.96, 0.34, 3]],
    tambal: [[50, 0, 0.3, 1.2], [57, p, 0.2, 1], [62, 2 * p, 0.22, 1], [55, 3 * p, 0.28, 1.2], [57, 4 * p, 0.28, 1.2], [64, 5 * p, 0.2, 1], [50, c, 0.38, 2.6], [57, c, 0.26, 2.6], [55, c + 0.6, 0.2, 1.6], [50, c + 0.96, 0.28, 2.6], [62, c + 0.96, 0.2, 2.6]],
  })
}
/** Rire de Barza : petites rafales de bec, notes qui sautillent. */
export const rire = (at: number, v = 1) => br(at, { gain: 0.8, notes: [[81, 0, 0.3 * v, 0.4], [83, 0.14, 0.3 * v, 0.4], [81, 0.28, 0.3 * v, 0.4], [83, 0.42, 0.28 * v, 0.4], [78, 0.56, 0.26 * v, 0.5]], rafales: [{ at: 0, n: 3, rate: 16, f: 2100 }, { at: 0.28, n: 3, rate: 16, f: 2000 }, { at: 0.56, n: 2, rate: 14, f: 1800 }] })
/** La partition d'un film, dans l'ordre du temps. */
export const partition = (...reperes: (Repere | Repere[])[]): Repere[] => reperes.flat().sort((a, b) => a.at - b.at)
