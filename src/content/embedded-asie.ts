// Packs japonais, coréen et chinois : table à part, chargée à la demande (≈ 130 chargeurs par langue pèsent sur le démarrage).
import type { Pack } from '../engine/content-types'

export const asie = import.meta.glob<Pack>(['/content/packs/ja.*.json', '/content/packs/ko.*.json', '/content/packs/zh.*.json'], { import: 'default' })
