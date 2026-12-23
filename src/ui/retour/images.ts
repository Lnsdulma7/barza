// Images de la scène « Le retour » : un seul fichier (scripts/intro-scene/paquet.py), chargé à l'ouverture de la page
// Hors du précache (trop lourd pour tout le monde) mais gardé par le service worker après la première vue (sw.ts).
import paquetUrl from '../../assets/retour/retour.bin?url'
import paquet from '../../assets/retour/retour.json'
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
