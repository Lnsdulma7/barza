// Images de la scène d'intro : un seul fichier (scripts/film/paquet.py), chargé au premier lancement seulement
// et laissé hors du cache hors-ligne (l'extension .bin n'y entre pas, voir vite.config.ts).
import paquetUrl from '../../assets/intro/barza.bin?url'
import paquet from '../../assets/intro/barza.json'
import { chargerPaquet } from '../film/pellicule'
import type { Segments } from './deroule'

export const SEGMENTS = paquet.segments as unknown as Segments

export interface ImagesIntro { ombre: Blob; barza: Blob[] }

/** L'ombre est la première image du fichier. */
export async function chargerImages(signal: AbortSignal): Promise<ImagesIntro> {
  const [ombre, ...barza] = await chargerPaquet(paquetUrl, paquet.tailles, signal)
  return { ombre, barza }
}
