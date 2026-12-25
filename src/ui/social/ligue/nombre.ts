import { localeOf } from '../../../i18n/helpers'

/** 2 640 en français, avec une espace fine qui ne coupe pas. */
export const nombre = (n: number): string => n.toLocaleString(localeOf()).replace(/\s/g, '\u202f')
