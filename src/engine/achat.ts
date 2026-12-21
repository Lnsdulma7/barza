// Achat en boutique (v0.48, choix de Léo le 2026-12-18) : animation « Cumpărat! » et version fête des objets chers.
// Pur : seuil, règle de fête et durées de l'animation (ms). Le rendu est dans ui/boutique/AchatScene.svelte.
import type { Objet } from './boutique'
import { getUiLang } from './langs'
import { msg } from '../i18n/lazy'

/** Prix catalogue (jamais le prix soldé) à partir duquel un achat fait la fête. */
export const SEUIL_FETE = 600

/** Fête si l'objet est cher (prix catalogue) ou s'il était dans les souhaits de Léo. Jamais pour le gel. */
export function isFestive(o: Pick<Objet, 'id' | 'prix'>, wishId?: string): boolean {
  if (o.id === 'gel') return false
  return o.prix >= SEUIL_FETE || o.id === wishId
}

/** Durées de l'animation « tampon » (ms), de l'appui jusqu'à l'objet révélé (~1,6 s). */
export const TIMELINE = {
  monte: 380,
  tampon: 260,
  decompte: 500,
  reste: 120,
  sortie: 280,
  dechire: 480,
  plie: 300,
} as const

/** Instant de la révélation de l'objet (ms) = fin de la partie commune. */
export const REVEAL_AT = TIMELINE.monte + TIMELINE.tampon + TIMELINE.reste + TIMELINE.sortie + TIMELINE.plie

/** Phrase lue par les lecteurs d'écran (aria-live) après l'achat. */
export function annonceAchat(nom: string, solde: number): string {
  return msg('divMoteur.annonceAchat', { nom, solde: solde.toLocaleString(getUiLang()) })
}
