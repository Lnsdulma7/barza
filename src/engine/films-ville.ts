// Films de « Ta route » (demande de Léo, 2026-12-24) : un film par ville ouverte, dans l'ordre, puis les retrouvailles.
// Le premier passe à la toute première visite de « Ta route », les autres quand on y revient après l'ouverture d'une ville.
// Film vu = ligne `achievements` « film:<étape> » (comprise dans la sauvegarde). Logique pure, testée dans tests/films-ville.test.ts.
import { superBossAchievement, type QueteFile } from './quete'

/** Numéro du film des retrouvailles, après les huit villes. */
export const RETROUVAILLES = 9

export interface FilmVille {
  /** De 1 à 8 : la ville ; 9 : les retrouvailles. */
  numero: number
  /** Étape du voyage où il se passe. */
  etape: string
}

export interface FilmAVoir extends FilmVille {
  /** La ville la plus loin vient de s'ouvrir (sinon : film d'une ville déjà ouverte, ou les retrouvailles). */
  nouvelleVille: boolean
  /** À annoncer sur la tuile de l'accueil : tout, sauf le film de départ. */
  annonce: boolean
}

export const filmAchievement = (f: FilmVille) => (f.numero === RETROUVAILLES ? `film:${f.etape}:fin` : `film:${f.etape}`)

/** Les films des villes ouvertes, et celui des retrouvailles une fois le dernier super boss vaincu. */
export function filmsOuverts(quete: QueteFile, villeOuverte: number, faits: ReadonlySet<string>): FilmVille[] {
  const films = quete.cities.slice(0, Math.min(villeOuverte + 1, RETROUVAILLES - 1)).map((c, i) => ({ numero: i + 1, etape: c.stage }))
  const derniere = quete.cities[quete.cities.length - 1]
  if (faits.has(superBossAchievement(derniere.superBoss.id))) films.push({ numero: RETROUVAILLES, etape: derniere.stage })
  return films
}

/** Le prochain film à montrer : le premier pas encore vu, pour garder l'histoire dans l'ordre. */
export function filmAVoir(quete: QueteFile, villeOuverte: number, faits: ReadonlySet<string>): FilmAVoir | undefined {
  const film = filmsOuverts(quete, villeOuverte, faits).find((f) => !faits.has(filmAchievement(f)))
  if (!film) return undefined
  return { ...film, nouvelleVille: villeOuverte > 0 && film.numero === villeOuverte + 1, annonce: villeOuverte > 0 }
}
