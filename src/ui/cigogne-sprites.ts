// Feuilles d'images de la cigogne en rendu « Doux » 64 px (toile 88 × 88 marges comprises).
// Générées par /mnt/project-files/pixel-hd/gen_barza_hd.py (doux, 64) ; calques d'accessoires par run_acc.
import contente from '../assets/cigogne/doux/contente.png'
import encourage from '../assets/cigogne/doux/encourage.png'
import surprise from '../assets/cigogne/doux/surprise.png'
import fiere from '../assets/cigogne/doux/fiere.png'
import endormie from '../assets/cigogne/doux/endormie.png'
import triste from '../assets/cigogne/doux/triste.png'
import hourra from '../assets/cigogne/doux/hourra.png'

export type Humeur = 'contente' | 'encourage' | 'surprise' | 'fiere' | 'endormie' | 'triste' | 'hourra'

export const SPRITE_CIGOGNE: Record<Humeur, string> = { contente, encourage, surprise, fiere, endormie, triste, hourra }

/** Nombre d'images de l'animation, image de clignement en plus (en dernier) et cadence. */
const FRAMES: Record<Humeur, { frames: number; blink: boolean; ms: number }> = {
  contente: { frames: 4, blink: false, ms: 170 },
  encourage: { frames: 4, blink: true, ms: 170 },
  surprise: { frames: 6, blink: true, ms: 170 },
  fiere: { frames: 4, blink: false, ms: 170 },
  endormie: { frames: 4, blink: false, ms: 420 },
  triste: { frames: 4, blink: true, ms: 170 },
  hourra: { frames: 4, blink: false, ms: 170 },
}
export const framesCigogne = (h: Humeur) => FRAMES[h]

// Calques : chargés à la demande par Vite (URL seulement), un par accessoire et par humeur.
const CALQUES = import.meta.glob('../assets/cigogne/doux/acc/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

/** URL du calque de l'accessoire pour cette humeur, ou undefined si l'accessoire n'a pas de calque. */
export function calqueAccessoire(acc: string, h: Humeur): string | undefined {
  return CALQUES[`../assets/cigogne/doux/acc/acc-${acc}-${h}.png`]
}
