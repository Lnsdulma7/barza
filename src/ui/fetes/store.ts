// Fêtes (v0.13) : fête en attente et calendrier, recalculés à chaque changement (fête faite, mots ajoutés).
import { liveQuery } from 'dexie'
import { loadFetesContext } from '../../db/fetes-data'

export const fetesLive = () => liveQuery(() => loadFetesContext())

const ICONES = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/fetes/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]),
)
/** Icône pixel d'une fête (règle : jamais d'émoji). */
export const feteIcon = (id: string) => ICONES[id]

export const dayMonth = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ')
export const dayMonthShort = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace(/^1 /, '1er ').replace('.', '')
