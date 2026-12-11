// Badges brodés en pixel (v015/gen-icones.py) : 6 familles × bronze, argent, or, verrouillé.
import { NIVEAUX, type Famille } from '../../engine/succes'

const BADGES = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/succes/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]),
)

export const badgeUrl = (f: Famille, niveau: number) => BADGES[`badge-${f}-${niveau < 0 ? 'verrou' : NIVEAUX[niveau]}`]
export const TIER_COLOR = ['#d99a5e', '#c3c9d1', 'var(--ocre)']
