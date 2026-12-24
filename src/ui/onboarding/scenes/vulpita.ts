// « Vulpita accueille » (demande de Léo, 2026-12-24), écran d'entrée du test de niveau : elle salue et se présente, propose de voir
// où on en est, fait un clin d'œil, puis attend. Déroulé et sons, en fonction d'une seule horloge ; fonctions pures, sans affichage.
import paquetUrl from '../../../assets/onboarding/vulpita.bin?url'
import paquet from '../../../assets/onboarding/vulpita.json'
import { boucles, lireImages, type Segments } from '../../encourager/scene'
import { chargerPaquet } from '../../film/pellicule'
import { FPS, lecture } from '../../film/temps'
import type { Repere } from '../../intro/sons'

export type Geste = 'salut' | 'coucou' | 'idee' | 'parle' | 'clin' | 'attend'
export const SEGMENTS = paquet.segments as unknown as Segments<Geste>
export const chargerVulpita = (signal?: AbortSignal) => chargerPaquet(paquetUrl, paquet.tailles, signal)

const duree = (nom: Geste) => SEGMENTS[nom][1] / FPS
/** Vulpita reste d'abord immobile, comme sur l'image de la page. */
const DEBUT = 0.35

export function deroulerVulpita(bulle1: string, bulle2: string) {
  const coucou = DEBUT + duree('salut')
  const idee = coucou + duree('coucou') * boucles(lecture(bulle1, 2.2), duree('coucou'))
  const parle = idee + duree('idee')
  const clin = parle + duree('parle') * boucles(lecture(bulle2, 1.5), duree('parle'))
  return { salut: DEBUT, bulle1: DEBUT + 0.2, coucou, idee, bulle2: idee + 0.14, parle, clin, attend: clin + duree('clin') }
}
export type DerouleVulpita = ReturnType<typeof deroulerVulpita>

export const imagesVulpita = (d: DerouleVulpita) => lireImages(SEGMENTS, [
  { nom: 'salut', debut: d.salut }, { nom: 'coucou', debut: d.coucou, boucle: true },
  { nom: 'idee', debut: d.idee }, { nom: 'parle', debut: d.parle, boucle: true },
  { nom: 'clin', debut: d.clin }, { nom: 'attend', debut: d.attend, boucle: true },
])

/** Bruitages discrets : le papier des bulles, trois notes pour le salut, deux qui montent pour la question, un tintement au clin d'œil. */
export const sonsVulpita = (d: DerouleVulpita): Repere[] => [
  { at: d.bulle1, voix: 'bruitage', motif: { gain: 0.8, papier: [0], notes: [[74, 0.02, 0.26], [78, 0.14, 0.28], [81, 0.26, 0.32, 1.4]] } },
  { at: d.bulle2, voix: 'bruitage', motif: { gain: 0.8, papier: [0], notes: [[76, 0.02, 0.24], [83, 0.16, 0.3, 1.4]] } },
  { at: d.clin + 0.1, voix: 'bruitage', motif: { gain: 0.8, notes: [], bells: [[93, 0, 0.2], [98, 0.08, 0.18, 1.4]] } },
]
