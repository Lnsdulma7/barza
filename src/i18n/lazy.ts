// Objets de données dont certains champs de texte sont lus dans la langue d'interface à chaque accès
// (catalogues d'objets, de boutique, d'accessoires…) : même forme qu'avant, mais traduisible.
import { t, type MessageKey } from './index'
import { cleSelonCours } from './noms-moldaves'

/** Lit un message dont la clé est construite (`prefix.cle.champ`), vérifiée par le test de catalogue. Les noms moldaves sont traduits hors du cours de roumain. */
export const msg = (key: string, vars?: Record<string, string | number>): string => t(cleSelonCours(key) as MessageKey, vars)

/** Copie `base` en ajoutant des champs lus à chaque accès (propriétés énumérables, donc `{ ...x }` les fige). */
export function lazyFields<T extends object, F extends Record<string, () => string | undefined>>(base: T, fields: F): T & { [K in keyof F]: ReturnType<F[K]> } {
  const out = { ...base }
  for (const [k, get] of Object.entries(fields)) Object.defineProperty(out, k, { get, enumerable: true, configurable: true })
  return out as T & { [K in keyof F]: ReturnType<F[K]> }
}

/** Liste de textes indexable comme un tableau (`NIVEAU_FR[n]`), chaque élément lu dans la langue d'interface à chaque accès. */
export function lazyList(keys: string[]): string[] {
  const out: string[] = new Array(keys.length)
  keys.forEach((k, i) => Object.defineProperty(out, String(i), { get: () => msg(k), enumerable: true, configurable: true }))
  return out
}

/** Objet dont chaque champ est lu (via son accesseur) à chaque accès : même forme qu'un objet ordinaire, texte dans la langue d'interface. */
export function lazyObject<T extends object>(getters: { [K in keyof T]: () => T[K] }): T {
  const out = {} as T
  for (const k of Object.keys(getters) as (keyof T)[]) Object.defineProperty(out, k, { get: getters[k], enumerable: true, configurable: true })
  return out
}

/** Copie `base` en y ajoutant des champs de tout type lus à chaque accès (comme `lazyFields`, sans la limite aux textes). */
export function lazyWith<T extends object, X extends object>(base: T, getters: { [K in keyof X]: () => X[K] }): T & X {
  const out = { ...base } as T & X
  for (const k of Object.keys(getters) as (keyof X)[]) Object.defineProperty(out, k, { get: getters[k], enumerable: true, configurable: true })
  return out
}
