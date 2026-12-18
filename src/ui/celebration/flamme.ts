// Flamme de série en origami (voir ui/origami/flamme.ts). Gardé ici pour les pages qui l'importaient depuis le pixel art.
import { flammeSvg, losange, miniFlamme, pastille } from '../origami/flamme'
export const FLAMME = flammeSvg()
export const FLAMME_MINI = miniFlamme()
export const PASTILLE_FAIT = pastille('fait')
export const PASTILLE_GEL = pastille('gel')
export const BRAISES = [losange('#ff8c1a'), losange('#ffd23f')]
