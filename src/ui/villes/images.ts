// Images des films de « Ta route » : un paquet par film (scripts/film/paquet.py), chargé seulement quand son film approche et
// gardé ensuite par le service worker (sw.ts). Hors du précache : 2 à 6 Mo chacun.
import { chargerPaquet } from '../film/pellicule'

const urls = import.meta.glob<string>('../../assets/villes/film-*.bin', { query: '?url', import: 'default', eager: true })
const paquets = import.meta.glob<{ tailles: number[] }>('../../assets/villes/film-*.json', { import: 'default', eager: true })

const cle = (numero: number, type: 'bin' | 'json') => `../../assets/villes/film-${numero}.${type}`

export const nombreImages = (numero: number): number => paquets[cle(numero, 'json')].tailles.length

/** Paquets en train d'arriver d'avance : le film attend le sien au lieu de le demander une deuxième fois. */
const enRoute = new Map<number, Promise<unknown>>()

export async function chargerFilm(numero: number, signal?: AbortSignal): Promise<Blob[]> {
  // Les graisses des bulles doivent être là avant de mesurer leurs lignes.
  const polices = Promise.allSettled([600, 700, 800].map((g) => document.fonts.load(`${g} 18px 'Plus Jakarta Sans'`)))
  await enRoute.get(numero)
  const images = await chargerPaquet(urls[cle(numero, 'bin')], paquets[cle(numero, 'json')].tailles, signal)
  await polices
  return images
}

/** Sur l'accueil, quand un film attend : son paquet arrive d'avance, sans gêner le reste. Une erreur ne compte pas, le film réessaiera. */
export function preparerFilm(numero: number): void {
  if (enRoute.has(numero)) return
  enRoute.set(
    numero,
    fetch(urls[cle(numero, 'bin')], { priority: 'low' })
      .then((r) => r.arrayBuffer())
      .catch(() => undefined)
      .finally(() => enRoute.delete(numero)),
  )
}
