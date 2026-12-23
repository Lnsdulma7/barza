// Sons de la scène d'intro (demande de Léo, 2026-12-23) : un bruitage discret par plan, puis une mélodie d'accueil qui suit
// l'humeur de Barza de bulle en bulle. Partition pure, sans lecture : Intro.svelte la joue au passage de l'horloge.
// La mélodie est en ré majeur, comme l'ouverture « Le pli » qui la précède : bois et țambal, clochettes pour les étoiles.
import type { Motif, Note } from '../../engine/sfx-motifs'
import type { Deroule } from './deroule'

export interface Repere {
  /** Instant de la scène, en secondes. */
  at: number
  /** Une phrase de la mélodie fait taire la précédente (un toucher peut sauter une bulle) ; un bruitage, non. */
  voix: 'bruitage' | 'melodie'
  motif: Motif
}

/** Durée visée d'un temps, en secondes ; chaque phrase l'étire un peu pour tomber juste avec la fin de sa bulle. */
const TEMPS = 0.375

/** [note MIDI, départ en temps, vélocité, durée relative] */
type Partition = readonly Note[]

/** Accompagnement de țambal : un temps par note, chaque accord dure trois temps. */
const accords = (suite: readonly (readonly [number, number, number])[], vel: number): Note[] =>
  suite.flatMap((accord, i) => accord.map((note, j): Note => [note, i * 3 + j, j ? vel * 0.7 : vel, 1.6]))

const RE = [50, 57, 62] as const
const SOL = [55, 59, 62] as const
const LA = [57, 61, 64] as const
const SI_MINEUR = [47, 54, 59] as const
const FA_DIESE_MINEUR = [54, 57, 61] as const

interface Phrase { chant: Partition; tambal: Partition }

/** « Salut, moi c'est Barza ! » : quatre notes qui montent, comme un signe de l'aile. */
const SALUT: Phrase = {
  chant: [[69, 0, 0.3], [74, 0.5, 0.32], [78, 1, 0.34], [81, 2, 0.36, 2]],
  tambal: [[50, 0, 0.26, 1.6], [57, 1, 0.18, 1.6], [62, 2, 0.2, 1.6], [57, 3, 0.16, 1.6]],
}

/** Le frère égaré : le même air, plus lent et en mineur, qui retombe. */
const FRERE: Phrase = {
  chant: [
    [78, 0, 0.28, 1.8], [76, 1.5, 0.24], [74, 2, 0.26, 1.8],
    [73, 3, 0.24, 1.8], [69, 4.5, 0.22, 2],
  ],
  tambal: accords([SI_MINEUR, FA_DIESE_MINEUR], 0.22),
}

/** Il explique : une marche tranquille, qui remonte peu à peu vers la question. */
const EXPLIQUE: Phrase = {
  chant: [
    [71, 0, 0.22, 1.4], [74, 1.5, 0.22],
    [73, 3, 0.22, 1.4], [76, 4.5, 0.24],
    [74, 6, 0.24, 1.4], [78, 7.5, 0.26],
    [76, 9, 0.28, 1.4], [79, 10.5, 0.3],
  ],
  tambal: accords([SOL, LA, SI_MINEUR, LA], 0.2),
}

/** « On s'entraîne ensemble ? » : l'air du salut revient en fête et se pose sur la tonique. */
const JOIE: Phrase & { clochettes: Partition } = {
  chant: [
    [74, 0, 0.34], [78, 0.5, 0.36], [81, 1, 0.4], [86, 1.5, 0.44, 1.6],
    [83, 2.5, 0.36], [81, 3, 0.38], [78, 3.5, 0.34],
    [76, 4, 0.36], [81, 4.5, 0.4],
    [86, 5.5, 0.44, 3], [81, 5.5, 0.26, 3], [78, 5.5, 0.26, 3],
  ],
  tambal: [
    [50, 0, 0.3, 1.6], [57, 0.5, 0.2, 1.6], [62, 1, 0.22, 1.6],
    [55, 2, 0.28, 1.6], [62, 2.5, 0.2, 1.6],
    [57, 3.5, 0.28, 1.6], [64, 4, 0.2, 1.6],
    [50, 5.5, 0.34, 2.4], [57, 5.5, 0.24, 2.4],
  ],
  clochettes: [
    [98, 0.6, 0.2], [93, 0.8, 0.16], [102, 1.1, 0.18],
    [98, 5.6, 0.2, 1.6], [102, 5.9, 0.16, 1.6], [105, 6.2, 0.14, 2],
  ],
}

/** Passe une partition des temps aux secondes. */
const enSecondes = (partition: Partition, temps = TEMPS): Note[] =>
  partition.map(([note, at, vel, longueur]) => [note, at * temps, vel, longueur])

/** Remplit exactement la durée d'une bulle, en reprenant la partition du début s'il le faut. */
function mesurer(partition: Partition, boucle: number, duree: number): Note[] {
  const total = Math.max(1, Math.round(duree / TEMPS))
  const notes: Note[] = []
  for (let debut = 0; debut < total; debut += boucle) {
    for (const [note, at, vel, longueur] of partition) {
      if (debut + at < total) notes.push([note, debut + at, vel, longueur])
    }
  }
  return enSecondes(notes, duree / total)
}

/** Petit froissement d'une bulle de papier qui s'ouvre. */
const OUVERTURE_BULLE: Motif = { gain: 0.6, papier: [0], notes: [] }

export function composer(d: Deroule): Repere[] {
  const [b1, b2, b3, b4] = d.bulles
  const bruitage = (at: number, motif: Motif): Repere => ({ at, voix: 'bruitage', motif })
  const melodie = (at: number, motif: Motif): Repere => ({ at, voix: 'melodie', motif })
  const phrase = (p: Phrase, boucle: number, de: number, a: number) =>
    melodie(de, { notes: mesurer(p.chant, boucle, a - de), tambal: mesurer(p.tambal, boucle, a - de) })

  return [
    // Il tombe : un sifflement qui descend, jamais plus fort que le choc.
    bruitage(d.chute, { notes: [], glisses: [[0, d.choc - d.chute, 88, 69, 0.34]] }),
    // Il touche le sol, puis rebondit deux fois, de moins en moins fort.
    bruitage(d.choc, {
      notes: [[45, 0, 0.36, 0.5], [50, 0.34, 0.2, 0.4], [55, 0.54, 0.12, 0.3]],
      drums: [[38, 0, 0.7, 0.22], [43, 0.34, 0.38, 0.14], [47, 0.54, 0.2, 0.1]],
      papier: [0.01],
    }),
    // Il a mal : deux claquements de bec, et l'aile qui frotte.
    bruitage(d.douleur, { gain: 0.7, notes: [], rafales: [{ at: 0.02, n: 2, rate: 9, f: 1700 }], papier: [0.2, 0.46] }),
    // Il nous voit : deux petites notes qui montent, comme une question.
    bruitage(d.surprise + 0.18, { notes: [[78, 0, 0.26, 0.5], [85, 0.09, 0.32, 0.9]] }),

    ...d.bulles.map((at) => bruitage(at, OUVERTURE_BULLE)),
    phrase(SALUT, 4, b1, b2),
    phrase(FRERE, 6, b2, b3),
    phrase(EXPLIQUE, 12, b3, b4),
    // La dernière bulle reste : la mélodie se termine et laisse le silence.
    melodie(b4, {
      gain: 0.75,
      notes: enSecondes(JOIE.chant),
      tambal: enSecondes(JOIE.tambal),
      bells: enSecondes(JOIE.clochettes),
    }),
  ].sort((a, b) => a.at - b.at)
}
