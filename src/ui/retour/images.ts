// Images de la scène « Le retour » : un seul fichier (scripts/film/paquet.py), chargé à l'ouverture de la page
// Hors du précache (trop lourd pour tout le monde) mais gardé par le service worker après la première vue (sw.ts).
import paquetUrl from '../../assets/retour/retour.bin?url'
import paquet from '../../assets/retour/retour.json'
import { chargerPaquet } from '../film/pellicule'
import type { SegmentsRetour } from './deroule'

export const SEGMENTS_RETOUR = paquet.segments as unknown as SegmentsRetour

export interface ImagesRetour { ombreDos: Blob; ombreFace: Blob; barza: Blob[] }

export async function chargerImagesRetour(signal: AbortSignal): Promise<ImagesRetour> {
  // Deux ombres (de dos, de face), puis les images de Barza.
  const [ombreDos, ombreFace, ...barza] = await chargerPaquet(paquetUrl, paquet.tailles, signal)
  return { ombreDos, ombreFace, barza }
}
