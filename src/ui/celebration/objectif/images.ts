// Images de la scène « Objectif atteint » : un seul fichier (scripts/objectif-scene/paquet.py), les nuages en premier puis Barza.
import paquetUrl from '../../../assets/objectif/barza.bin?url'
import paquet from '../../../assets/objectif/barza.json'
import { decouper } from '../../intro/images'
import type { Segments } from './deroule'

export const SEGMENTS = paquet.segments as unknown as Segments
export const ETOILE = paquet.etoile as unknown as readonly (readonly [number, number])[]
const NUAGES = 3

export async function chargerImages(signal: AbortSignal): Promise<{ nuages: Blob[]; barza: Blob[] }> {
  const reponse = await fetch(paquetUrl, { signal })
  if (!reponse.ok) throw new Error(`Images de l’objectif : ${reponse.status}`)
  const { ombre, barza } = decouper(await reponse.arrayBuffer(), paquet.tailles)
  const toutes = [ombre, ...barza]
  return { nuages: toutes.slice(0, NUAGES), barza: toutes.slice(NUAGES) }
}
