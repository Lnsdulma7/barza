// Dessins origami des alliés et des boss, icônes d'objets (scripts/origami/gen.mjs ; jamais d'émoji).
import type { AllyId, IconId } from '../../engine/journey'
import { speakTarget } from '../speech'
import { ALLIES } from '../../db/journey-data'
import { TENUES, type TenueId } from '../cosmetiques'
import { onLook, type Look } from '../look'

const url = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]))
const ALLY_SVG = url(import.meta.glob('../../assets/allies/*.svg', { eager: true, query: '?url', import: 'default' }))
const BOSS_SVG = url(import.meta.glob('../../assets/boss/*.svg', { eager: true, query: '?url', import: 'default' }))
const TENUE_SVG = url(import.meta.glob('../../assets/allies/tenues/*.svg', { eager: true, query: '?url', import: 'default' }))
const ICON_SVG = url(import.meta.glob('../../assets/icones/*.svg', { eager: true, query: '?url', import: 'default' }))

export type AllyMood = 'content' | 'parle' | 'surpris' | 'pensif'
// Tenues achetées (lot 20) : l'allié qui la porte a son dessin habillé (assets/allies/tenues).
let worn = new Set<TenueId>()
onLook((l) => { worn = new Set((Object.keys(TENUES) as TenueId[]).filter((a) => l[`tenue_${a}` as keyof Look] === a)) })
/** Dessin d'un allié avec sa tenue de la boutique (aperçu, même si elle n'est pas portée). */
export const tenueSprite = (id: TenueId, mood: AllyMood = 'content') => TENUE_SVG[`${id}-${mood}`]
export const allySprite = (id: AllyId, mood: AllyMood = 'content') => (worn.has(id as TenueId) && TENUE_SVG[`${id}-${mood}`]) || ALLY_SVG[`${id}-${mood}`]
export type BossMood = 'defi' | 'moqueur' | 'touche' | 'vaincu' | 'effigie'
export const bossSprite = (id: string, mood: BossMood = 'defi') => BOSS_SVG[`${id}-${mood}`] ?? BOSS_SVG[`${id}-defi`]
export const iconUrl = (id: IconId) => ICON_SVG[id] ?? ICON_SVG[`en-${id}`]

/** Lit une réplique avec la voix de l'allié (hauteur et débit propres). */
export function speakAlly(id: AllyId, text: string) {
  const v = ALLIES.get(id)?.voice
  return speakTarget(text, v ? { pitch: v.pitch, rate: v.rate, gender: v.gender } : {})
}
