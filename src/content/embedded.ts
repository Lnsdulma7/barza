// Packs embarqués dans l'app : tous les fichiers de content/packs/.
// En développement seulement, le mini jeu d'exemple de content/demo/ est ajouté.
// Chargés à la demande (import dynamique) : ils pèsent ≈ 3 Mo et ne doivent pas ralentir le premier affichage.
import type { Pack } from '../engine/content-types'

const real = import.meta.glob<Pack>('/content/packs/*.json', { import: 'default' })
const demo = import.meta.env.DEV || import.meta.env.VITE_DEMO === '1'
  ? import.meta.glob<Pack>('/content/demo/*.json', { import: 'default' })
  : {}

let cache: Promise<Pack[]> | undefined

/** Tous les packs embarqués (chargés une seule fois, puis gardés en mémoire). */
export function loadEmbeddedPacks(): Promise<Pack[]> {
  cache ??= Promise.all([...Object.values(real), ...Object.values(demo)].map((load) => load()))
  return cache
}
