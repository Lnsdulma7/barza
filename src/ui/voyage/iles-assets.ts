// Images de « Ta route » en îles (rendues dans Blender, une couleur par ville, les mêmes pour tous les mondes) :
// grandes et petites îles, socles, gouttes, et Barza. `-blanc` = la version en papier blanc d'une ville fermée.
const FILES = import.meta.glob('../../assets/route/*.webp', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const URLS = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.replace(/^.*\/|\.webp$/g, ''), url]))

/** Lettre de couleur de chaque ville, dans l'ordre du voyage (jaune, vert, corail, lavande, orange, turquoise, indigo, glacier). */
const COLORS = ['j', 'v', 'c', 'l', 'o', 'q', 'i', 'g'] as const
/** Couleur de la tache de chaque ville, pour les pastilles du haut. */
export const CITY_PAINT = ['#f7c948', '#8fce86', '#f59a8b', '#b9a5e2', '#f6a04d', '#5cc4bd', '#5b6bb8', '#bfe0f4'] as const

export type IsleKind = 'grande' | 'petite'
const letter = (index: number) => COLORS[index % COLORS.length]
const get = (name: string) => URLS[name] ?? ''

export const isleUrl = (kind: IsleKind, index: number, white = false) => get(`${kind}-${letter(index)}${white ? '-blanc' : ''}`)
export const socleUrl = (index: number, big: boolean, white = false) => (white ? get(`socle-b-${big ? 's' : 'p'}-blanc`) : get(`socle-${letter(index)}-${big ? 's' : 'p'}`))
export const dropUrl = (index: number, white = false) => (white ? get('goutte-b-blanc') : get(`goutte-${letter(index)}`))
export const barzaUrl = (pose: 'salut' | 'penche') => get(`perso-${pose}`)
