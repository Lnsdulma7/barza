// Sprites pixel des alliés et des boss, icônes d'objets (règle : tout objet en pixel art, jamais d'émoji).
import type { AllyId, IconId } from '../../engine/journey'
import { speakRo } from '../speech'
import { ALLIES } from '../../db/journey-data'

const url = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]))
const ALLY_SVG = url(import.meta.glob('../../assets/allies/*.svg', { eager: true, query: '?url', import: 'default' }))
const BOSS_SVG = url(import.meta.glob('../../assets/boss/*.svg', { eager: true, query: '?url', import: 'default' }))
const ICON_SVG = url(import.meta.glob('../../assets/icones/*.svg', { eager: true, query: '?url', import: 'default' }))

export type AllyMood = 'content' | 'parle' | 'surpris' | 'pensif'
export const allySprite = (id: AllyId, mood: AllyMood = 'content') => ALLY_SVG[`${id}-${mood}`]
export type BossMood = 'defi' | 'moqueur' | 'touche' | 'vaincu'
export const bossSprite = (id: string, mood: BossMood = 'defi') => BOSS_SVG[`${id}-${mood}`] ?? BOSS_SVG[`${id}-defi`]
export const iconUrl = (id: IconId) => ICON_SVG[id]

/** Lit une réplique avec la voix de l'allié (hauteur et débit propres). */
export function speakAlly(id: AllyId, text: string) {
  const v = ALLIES.get(id)?.voice
  return speakRo(text, v ? { pitch: v.pitch, rate: v.rate, gender: v.gender } : {})
}
