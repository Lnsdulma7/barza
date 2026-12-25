// Images de « Bienvenue dans Plus » : un seul fichier (scripts/film/paquet.py) avec les deux bancs de nuages en premier, puis les 119 images de Barza.
// Extension .bin : hors du cache hors-ligne, pour ne pas alourdir l'appli tant que la vente est fermée.
// À l'ouverture de la vente, passer en .pack (le cache hors-ligne en garde les .pack).
import paquetUrl from '../../../assets/plus/film.bin?url'
import paquet from '../../../assets/plus/film.json'
import { chargerPaquet } from '../../film/pellicule'
import type { Segments } from './deroule'

export const SEGMENTS = paquet.segments as unknown as Segments
/** Hauteur des pieds de Barza dans chaque image, en unités du dessin (mesurée sur l'image). */
export const PIEDS = paquet.ancres as unknown as readonly number[]
const BANCS = 2

export async function chargerImages(signal: AbortSignal): Promise<{ bancs: Blob[]; barza: Blob[] }> {
  const toutes = await chargerPaquet(paquetUrl, paquet.tailles, signal)
  return { bancs: toutes.slice(0, BANCS), barza: toutes.slice(BANCS) }
}
