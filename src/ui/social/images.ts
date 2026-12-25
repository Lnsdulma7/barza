// Images de la page Social (fabriquées par scripts/social/images.py), chargées seulement quand l'écran les affiche.
import poses from '../../assets/social/poses.json'
import coffre from '../../assets/objets/coffre.svg'
import type { Foulard, RangId } from '../../engine/social'

const urls = import.meta.glob<string>('../../assets/social/*.webp', { eager: true, query: '?url', import: 'default' })
const image = (nom: string): string => urls[`../../assets/social/${nom}.webp`]

export type Pose = keyof typeof poses
export const POSES = poses

export const bande = (pose: Pose, foulard: Foulard): string => image(`${pose}-${foulard}`)
export const tete = (foulard: Foulard): string => image(`tete-${foulard}`)
export const grand = (foulard: Foulard): string => image(`grand-${foulard}`)
export const metal = (rang: RangId | 'gris'): string => image(`metal-${rang}`)
export const COFFRE: string = coffre
