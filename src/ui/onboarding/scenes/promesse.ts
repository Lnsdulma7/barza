// « La promesse » (demande de Léo, 2026-12-24) : Barza compte sur ses plumes ce qu'on saura faire dans un mois, une bulle par plume,
// puis joint les ailes, plumes croisées, et demande qu'on l'aide à retrouver son frère. Déroulé et sons, en fonction d'une seule
// horloge ; fonctions pures, sans affichage.
import paquetUrl from '../../../assets/onboarding/promesse.bin?url'
import paquet from '../../../assets/onboarding/promesse.json'
import { lireImages, type Mouvement, type Segments } from '../../encourager/scene'
import { chargerPaquet } from '../../film/pellicule'
import { FPS } from '../../film/temps'
import type { Repere } from '../../intro/sons'

export type Geste = 'annonce' | 'parle0' | 'compte1' | 'parle1' | 'compte2' | 'parle2' | 'compte3' | 'parle3' | 'joint' | 'yeux' | 'supplie'
export const SEGMENTS = paquet.segments as unknown as Segments<Geste>
export const chargerPromesse = (signal?: AbortSignal) => chargerPaquet(paquetUrl, paquet.tailles, signal)

const duree = (nom: Geste) => SEGMENTS[nom][1] / FPS
const DEBUT = 0.25
/** La bulle s'ouvre quand la plume se déplie. */
const DEPLI = 0.14

/** Combien de fois Barza ouvre le bec : l'annonce, puis chaque promesse. Rythme rapide : les bulles restent affichées, on finit de lire à la fin. */
const TOURS = [1, 1, 1, 1]

export function deroulerPromesse() {
  const mouvements: Mouvement<Geste>[] = []
  /** Début de chaque prise de parole (l'annonce, un, deux, trois, la demande), et ouverture de sa bulle. */
  const paroles: number[] = []
  let t = DEBUT
  TOURS.forEach((tours, i) => {
    const geste = (i ? `compte${i}` : 'annonce') as Geste
    const parle = `parle${i}` as Geste
    paroles.push(t)
    mouvements.push({ nom: geste, debut: t })
    t += duree(geste)
    mouvements.push({ nom: parle, debut: t, boucle: true })
    t += duree(parle) * tours
  })
  const joint = t
  const yeux = joint + duree('joint')
  const supplie = yeux + duree('yeux')
  mouvements.push({ nom: 'joint', debut: joint }, { nom: 'yeux', debut: yeux }, { nom: 'supplie', debut: supplie, boucle: true })
  paroles.push(joint)
  return { mouvements, paroles, bulles: [...paroles.slice(0, -1).map((p) => p + DEPLI), yeux + 0.08], joint, yeux, supplie }
}
export type DeroulePromesse = ReturnType<typeof deroulerPromesse>

export const imagesPromesse = (d: DeroulePromesse) => lireImages(SEGMENTS, d.mouvements)

/** Une note de plus à chaque plume ; un souffle quand les ailes se joignent ; un accord doux et des clochettes quand il rouvre les yeux. */
export function sonsPromesse(d: DeroulePromesse): Repere[] {
  const notes = [69, 74, 78, 81]
  return [
    ...d.bulles.slice(0, -1).map((at, i): Repere => ({
      at, voix: 'bruitage',
      motif: { gain: 0.8, papier: [0], notes: i ? [[notes[i], 0.02, 0.32], [notes[i] + 12, 0.1, 0.14, 1.2]] : [[62, 0.02, 0.24], [69, 0.14, 0.26, 1.2]] },
    })),
    { at: d.joint + 0.2, voix: 'bruitage', motif: { gain: 0.8, notes: [], souffles: [[0, 0.3, 500, 1100, 0.22]], papier: [0.18] } },
    {
      at: d.bulles[d.bulles.length - 1], voix: 'melodie',
      motif: {
        gain: 0.8, papier: [0],
        notes: [[74, 0.05, 0.26, 1.8], [78, 0.35, 0.26, 1.8], [76, 0.75, 0.24, 1.6], [81, 1.1, 0.3, 3]],
        tambal: [[50, 0.05, 0.24, 2], [57, 0.35, 0.16, 2], [62, 0.7, 0.18, 2], [66, 1.1, 0.16, 3]],
        bells: [[93, 0.1, 0.16], [98, 0.24, 0.16], [102, 1.2, 0.16, 2]],
      },
    },
  ]
}
