import { NOUVEAUX_ACCESSOIRES } from './cosmetiques'
import { CALQUES } from './accessoires-origami'

// Accessoires de la cigogne. Un seul porté à la fois.
// Dessins origami (charte du 2026-12-18) générés par scripts/origami/gen.mjs, posés dans le repère de Barza (viewBox -2 8 80 80).
export type Accessoire = 'fluier' | 'batista' | 'spice' | 'sac' | 'chapeau' | 'lunettes' | 'ghiocel' | 'cozonac' | 'martisor' | 'caciula' | 'couronne' | 'raisin' | 'toque'

const BASE: Record<Exclude<Accessoire, 'fluier' | 'batista' | 'spice'>, { nom: string; avec?: string }> = {
  sac: { nom: 'Sac de voyage' },
  chapeau: { nom: 'Chapeau de paille', avec: 'son chapeau de paille' },
  lunettes: { nom: 'Lunettes de soleil', avec: 'ses lunettes de soleil' },
  ghiocel: { nom: 'Perce-neige', avec: 'son perce-neige' },
  cozonac: { nom: 'Cozonac', avec: 'sa part de cozonac' },
  martisor: { nom: 'Mărțișor', avec: 'son mărțișor' },
  caciula: { nom: 'Căciulă', avec: 'sa căciulă' },
  couronne: { nom: 'Couronne de fleurs', avec: 'sa couronne de fleurs' },
  raisin: { nom: 'Grappe de raisin', avec: 'sa grappe de raisin' },
  toque: { nom: 'Toque de diplômée', avec: 'sa toque de diplômée' },
}

/** Accessoires de la boutique du lot 20 (fluier, batistă, coroniță d'épis) en plus de ceux du départ. */
const NOMS: Record<Accessoire, { nom: string; avec?: string }> = { ...BASE, ...NOUVEAUX_ACCESSOIRES }
export const ACCESSOIRES = Object.fromEntries(
  (Object.keys(NOMS) as Accessoire[]).map((k) => [k, { ...NOMS[k], calque: CALQUES[k] }]),
) as Record<Accessoire, { nom: string; avec?: string; calque: string }>

/** Ajoute le calque de l'accessoire à la fin d'un dessin de la cigogne. */
export function withAccessory(svg: string, acc?: string): string {
  const a = acc && (ACCESSOIRES as Record<string, { calque: string }>)[acc]
  return a ? svg.replace(/<\/svg>\s*$/, a.calque + '</svg>') : svg
}
