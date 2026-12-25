// Sons du film 1 : le nid vide. Ré majeur, l'air du salut ; si mineur quand le nid est vide.
// Les instants sont ceux de l'animation 3D (villes-debloquees/film-etape-1/src/film1.py).
import { br, me, pas, partition, ploc } from './commun'

const PLOC = 0.29
const ENTRE = 0.42
const POSE = 1.62
const MARCHE = 2.57
const NID = 3.55
const PLUME = 4.55
const BULLE = 5.4
const PART = 7.55
const ARRIVE = 8.72
const TITRE = 8.95
/** Durée de son vol d'arrivée : trois battements et demi d'ailes. */
const VOL = POSE - 0.08 - ENTRE

export const SONS = partition(
  // La goutte tombe, la tache s'étale.
  br(0.02, { notes: [], glisses: [[0, PLOC - 0.04, 91, 74, 0.2]] }), ploc(PLOC),
  br(0.43, { notes: [[86, 0, 0.12, 0.3], [90, 0.05, 0.1, 0.3], [93, 0.11, 0.1, 0.3]] }),
  // Trois battements et demi d'ailes, l'air du salut commence.
  br(ENTRE, { gain: 2.4, notes: [], souffles: [0.1, 1.1, 2.1, 3.0].map((k, i): [number, number, number, number, number] => [(k * VOL) / 3.5, 0.2, 950, 300, 0.42 + i * 0.07]) }),
  me(0.62, { gain: 0.95, notes: [[69, 0, 0.3], [74, 0.25, 0.32], [78, 0.5, 0.35], [81, 1, 0.42, 2]], tambal: [[50, 0, 0.2, 1.5], [57, 0.5, 0.18, 1.5], [50, 1, 0.34, 2], [62, 1, 0.24, 2], [66, 1.12, 0.18, 2]] }),
  // Il se pose : la peinture gicle, le décor pousse.
  ploc(POSE, 1.35, -3), br(POSE + 0.03, { gain: 1.4, notes: [], papier: [0], souffles: [[0, 0.5, 300, 1500, 0.3]] }),
  br(2.04, { gain: 0.9, notes: [[62, 0, 0.24, 0.4], [69, 0.18, 0.22, 0.4], [74, 0.3, 0.22, 0.5]], glisses: [[0, 0.14, 50, 64, 0.26], [0.18, 0.12, 57, 71, 0.2], [0.3, 0.12, 62, 76, 0.18]] }),
  // Il va vers le nid, tout content. La phrase s'arrête en l'air.
  pas(MARCHE, 0.88, 4, 0.16),
  me(2.5, { gain: 0.95, notes: [[78, 0, 0.32], [81, 0.2, 0.34], [83, 0.4, 0.34], [81, 0.6, 0.32], [79, 0.8, 0.28], [76, 1.0, 0.24, 1.2]], tambal: [[55, 0, 0.22, 1.2], [62, 0.4, 0.18, 1.2], [57, 0.8, 0.2, 1.4]] }),
  // Personne. Un brin craque, puis un autre.
  br(NID + 0.42, { gain: 0.5, notes: [], rafales: [{ at: 0, n: 2, rate: 24, f: 950 }, { at: 0.36, n: 3, rate: 30, f: 800 }] }),
  // La plume jaillit : un souffle, trois clochettes.
  br(PLUME - 0.06, { gain: 1.6, notes: [], souffles: [[0, 0.55, 500, 2600, 0.5]], papier: [0.02] }),
  br(PLUME, { notes: [[74, 0.02, 0.3, 0.5], [83, 0.12, 0.34, 0.8]], bells: [[90, 0.14, 0.2, 1.4], [95, 0.26, 0.17, 1.6], [98, 0.4, 0.14, 2]] }),
  pas(4.87, 0.48, 3, 0.12),
  // « Où es-tu, mon frère ? » : le même air, en mineur, une corde à la fois.
  br(BULLE, { gain: 0.6, papier: [0], notes: [] }),
  me(BULLE + 0.05, { gain: 1.1, notes: [[78, 0, 0.3, 1.8], [76, 0.42, 0.24], [74, 0.56, 0.27, 1.8], [73, 0.9, 0.25, 1.8], [69, 1.32, 0.24, 2.2]], tambal: [[47, 0, 0.26, 1.8], [54, 0.28, 0.16, 1.6], [59, 0.56, 0.18, 1.6], [54, 0.9, 0.22, 1.8], [57, 1.18, 0.15, 1.6], [61, 1.46, 0.15, 2]] }),
  br(6.1, { notes: [], souffles: [[0, 0.7, 700, 1300, 0.16]] }),
  // Il se ressaisit, et court après elle.
  br(7.2, { notes: [[69, 0, 0.28, 0.5], [74, 0.1, 0.34, 0.6]] }),
  br(PART, { gain: 1.8, notes: [], souffles: [[0, 0.35, 500, 2000, 0.4]] }), pas(PART + 0.08, 0.79, 5, 0.26),
  ploc(7.72, 1.1, 5), ploc(8.0, 0.6, 9), ploc(8.12, 0.45, 12), ploc(8.22, 0.4, 14),
  me(PART + 0.07, {
    gain: 1.05,
    notes: [[74, 0, 0.36], [78, 0.18, 0.38], [81, 0.36, 0.42], [78, 0.54, 0.36], [81, 0.72, 0.42], [83, 0.9, 0.44], [86, 1.1, 0.5, 3], [81, 1.1, 0.3, 3], [78, 1.1, 0.3, 3], [81, 1.7, 0.3], [83, 1.88, 0.3], [86, 2.06, 0.34, 3]],
    tambal: [[50, 0, 0.3, 1.2], [57, 0.18, 0.2, 1], [62, 0.36, 0.22, 1], [55, 0.54, 0.28, 1.2], [57, 0.72, 0.28, 1.2], [64, 0.9, 0.2, 1], [50, 1.1, 0.38, 2.6], [57, 1.1, 0.26, 2.6], [55, 1.7, 0.2, 1.6], [50, 2.06, 0.28, 2.6], [62, 2.06, 0.2, 2.6]],
  }),
  // Il atterrit sur le vert ; le nom de la ville apparaît.
  ploc(ARRIVE, 1.1, 2),
  br(TITRE, { notes: [], bells: [[98, 0, 0.2, 1.6], [102, 0.13, 0.18, 1.6], [105, 0.26, 0.16, 2], [110, 0.7, 0.12, 2]] }),
)
