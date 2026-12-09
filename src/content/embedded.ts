// Packs embarqués dans l'app : tous les fichiers de content/packs/.
// En développement seulement, le mini jeu d'exemple de content/demo/ est ajouté.
import type { Pack } from '../engine/content-types'

const real = import.meta.glob<Pack>('/content/packs/*.json', { eager: true, import: 'default' })
const demo = import.meta.env.DEV || import.meta.env.VITE_DEMO === '1'
  ? import.meta.glob<Pack>('/content/demo/*.json', { eager: true, import: 'default' })
  : {}

export const EMBEDDED_PACKS: Pack[] = [...Object.values(real), ...Object.values(demo)]
