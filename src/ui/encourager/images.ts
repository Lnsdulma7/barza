// Images des scènes où Barza encourage : un fichier par scène (scripts/film/paquet.py), gardé hors connexion (voir vite.config.ts).
import drapeauUrl from '../../assets/encourager/encourager-drapeau.bin?url'
import drapeau from '../../assets/encourager/encourager-drapeau.json'
import elastiqueUrl from '../../assets/encourager/encourager-elastique.bin?url'
import elastique from '../../assets/encourager/encourager-elastique.json'
import rouladeUrl from '../../assets/encourager/encourager.bin?url'
import roulade from '../../assets/encourager/encourager.json'
import type { Point } from '../film/papier'
import { chargerPaquet } from '../film/pellicule'
import type { Segments as SegmentsRoulade } from './deroule'
import type { Segments } from './scene'

export const ROULADE = roulade.segments as unknown as SegmentsRoulade
export const ELASTIQUE = elastique.segments as unknown as Segments<'chute' | 'rebond' | 'tiens' | 'signe' | 'oups' | 'file'>
export const DRAPEAU = drapeau.segments as unknown as Segments<'tire' | 'cede' | 'voila' | 'montre' | 'flotte'>
/** Pour chaque image, le point où s'attache le cordon (chevilles, bout du bec), depuis le milieu de l'image. */
export const ANCRES_ELASTIQUE = elastique.ancres as unknown as readonly Point[]
export const ANCRES_DRAPEAU = drapeau.ancres as unknown as readonly Point[]

/** Gardées pour les sessions suivantes : la page revient souvent, chaque fichier n'est lu qu'une fois. */
function unique(url: string, tailles: readonly number[]): () => Promise<Blob[]> {
  let images: Promise<Blob[]> | undefined
  return () => {
    images ??= chargerPaquet(url, tailles).catch((err) => {
      images = undefined
      throw err
    })
    return images
  }
}
export const chargerRoulade = unique(rouladeUrl, roulade.tailles)
export const chargerElastique = unique(elastiqueUrl, elastique.tailles)
export const chargerDrapeau = unique(drapeauUrl, drapeau.tailles)
