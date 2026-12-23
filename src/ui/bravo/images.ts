// Images de « Bravo ! » : un seul fichier (scripts/film/paquet.py), chargé après un test de niveau seulement
// et laissé hors du cache hors-ligne (l'extension .bin n'y entre pas, voir vite.config.ts).
import paquetUrl from '../../assets/bravo/bravo.bin?url'
import paquet from '../../assets/bravo/bravo.json'
import { chargerPaquet } from '../film/pellicule'
import type { Segments } from './deroule'

export const SEGMENTS = paquet.segments as unknown as Segments

export const chargerImages = (signal: AbortSignal): Promise<Blob[]> => chargerPaquet(paquetUrl, paquet.tailles, signal)
