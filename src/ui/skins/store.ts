// Skins de fête côté écran (v0.37) : icônes des 45 skins et apparence de chaque objet d'après le sac.
import { derived } from 'svelte/store'
import type { Inventory, ObjetId } from '../../engine/objets'
import { objetIcon } from '../coeurs/store'
import { inventoryLive } from '../objets/session.svelte'
import { SKIN_BY_ID } from '../../db/objets-data'

const ICONS = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/skins/*.svg', { eager: true, query: '?no-inline', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, '').replace('--', ':'), v]),
)

/** Icône d'un skin (« craciun:potion »). */
export const skinIcon = (id: string): string => ICONS[id] ?? objetIcon(SKIN_BY_ID.get(id)?.objet ?? 'coffre')

/** Icône d'un objet, habillé de son skin de fête s'il en porte un. */
export function lookOf(inv: Inventory, k: ObjetId | string): string {
  const w = inv.skins?.worn?.[k as ObjetId]
  return w ? skinIcon(w.id) : objetIcon(k)
}

/** `$look(k)` : apparence en direct d'un objet. */
export const look = derived(inventoryLive, (inv) => (k: ObjetId | string) => lookOf(inv, k))
