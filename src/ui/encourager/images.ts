// Images de Barza qui encourage : un seul fichier (scripts/film/paquet.py), gardé hors connexion (voir vite.config.ts).
import paquetUrl from '../../assets/encourager/encourager.bin?url'
import paquet from '../../assets/encourager/encourager.json'
import { chargerPaquet } from '../film/pellicule'
import type { Segments } from './deroule'

export const SEGMENTS = paquet.segments as unknown as Segments

/** Gardées pour les sessions suivantes : la page revient souvent, le fichier n'est lu qu'une fois. */
let images: Promise<Blob[]> | undefined
export function chargerImages(): Promise<Blob[]> {
  images ??= chargerPaquet(paquetUrl, paquet.tailles).catch((err) => {
    images = undefined
    throw err
  })
  return images
}
