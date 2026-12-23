// Images de la scène « Le retour » : un seul fichier (scripts/intro-scene/paquet.py), chargé à l'ouverture de la page
// et laissé hors du cache hors-ligne, comme celui de l'intro.
import paquetUrl from '../../assets/retour/barza.bin?url'
import paquet from '../../assets/retour/barza.json'
import { decouper } from '../intro/images'
import type { SegmentsRetour } from './deroule'

export const SEGMENTS_RETOUR = paquet.segments as unknown as SegmentsRetour

export interface ImagesRetour { ombreDos: Blob; ombreFace: Blob; barza: Blob[] }

export async function chargerImagesRetour(signal: AbortSignal): Promise<ImagesRetour> {
  const reponse = await fetch(paquetUrl, { signal })
  if (!reponse.ok) throw new Error(`Images du retour : ${reponse.status}`)
  const { ombre, barza } = decouper(await reponse.arrayBuffer(), paquet.tailles)
  return { ombreDos: ombre, ombreFace: barza[0], barza: barza.slice(1) }
}
