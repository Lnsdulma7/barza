// Fêtes (v0.13) : fête en attente et calendrier, recalculés à chaque changement (fête faite, mots ajoutés).
import { liveQuery } from 'dexie'
import { loadFetesContext } from '../../db/fetes-data'
import { getUiLang } from '../../engine/langs'
import { localeOf } from '../../i18n/helpers'

export const fetesLive = () => liveQuery(() => loadFetesContext())

const ICONES = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/fetes/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)
    .map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]),
)
/** Icône pixel d'une fête (règle : jamais d'émoji). */
export const feteIcon = (id: string) => ICONES[id]

/** « 1er » : usage français seulement ; les autres langues gardent le chiffre. */
const premier = (s: string) => (getUiLang() === 'fr' ? s.replace(/^1 /, '1er ') : s)
export const dayMonth = (d: Date) => premier(d.toLocaleDateString(localeOf(), { day: 'numeric', month: 'long' }))
export const dayMonthShort = (d: Date) => premier(d.toLocaleDateString(localeOf(), { day: 'numeric', month: 'short' })).replace('.', '')
