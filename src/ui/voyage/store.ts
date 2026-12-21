// Voyage, rang et récompense en attente, recalculés à chaque XP gagnée.
import { liveQuery } from 'dexie'
import { loadJourneyContext } from '../../db/journey-data'
import { localeOf } from '../../i18n/helpers'

export const journeyLive = () => liveQuery(() => loadJourneyContext())

export const fmt = (n: number) => n.toLocaleString(localeOf())
