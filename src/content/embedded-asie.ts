// Packs des langues asiatiques (japonais, coréen) : leur table de chargeurs pèse ≈ 20 Ko par langue dans le code de
// démarrage (un chargeur par fichier). Elle vit dans son propre fichier, chargé à la demande avec les packs.
import type { Pack } from '../engine/content-types'

export const asie = import.meta.glob<Pack>(['/content/packs/ja.*.json', '/content/packs/ko.*.json'], { import: 'default' })
