// Les neuf films de « Ta route » : où et quand s'ouvrent les bulles, quand le nom de la ville apparaît, quels sons.
// Les images viennent de Blender (sources : dossier du projet, villes-debloquees/films-src/) ; les textes, de repliques.ts.
import type { Repere } from '../intro/sons'
import type { Replique } from './repliques'
import { SONS as SONS_1 } from './sons/film1'
import { SONS as SONS_2 } from './sons/film2'
import { SONS as SONS_3 } from './sons/film3'
import { SONS as SONS_4 } from './sons/film4'
import { SONS as SONS_5 } from './sons/film5'
import { SONS as SONS_6 } from './sons/film6'
import { SONS as SONS_7 } from './sons/film7'
import { SONS as SONS_8 } from './sons/film8'
import { SONS as SONS_9 } from './sons/film9'

export interface BulleFilm {
  texte: Replique
  /** Pointe de la bulle : % depuis la gauche et depuis le bas de l'image. */
  x: number
  bas: number
  /** Décalage de la bulle par rapport à sa pointe, en px pour une image large de 390 px. */
  dx: number
  /** Bulle sous celui qui parle, pointe en haut : elle laisse voir ce qu'il regarde. */
  dessous?: true
  /** Elle s'ouvre, elle se ferme (secondes). */
  de: number
  a: number
}

export interface FilmDeVille {
  bulles: readonly BulleFilm[]
  /** Le nom de la ville apparaît : instant, hauteur (% depuis le haut de l'image) et couleur. */
  titre: number
  haut: number
  couleur: string
  sons: readonly Repere[]
}

/** Dans l'ordre du voyage : le film `n` est à l'indice `n - 1`. */
export const FILMS: readonly FilmDeVille[] = [
  { bulles: [{ texte: 'ouEsTu', x: 43, bas: 63.5, dx: 6, de: 5.4, a: 7.4 }], titre: 8.95, haut: 11, couleur: '#a87400', sons: SONS_1 },
  {
    bulles: [
      { texte: 'aPied', x: 56, bas: 63, dx: -20, de: 4.75, a: 6.3 },
      { texte: 'biscuit', x: 38, bas: 69.5, dx: 22, de: 8.6, a: 10.75 },
    ],
    titre: 12.55, haut: 11, couleur: '#3f8a3a', sons: SONS_2,
  },
  {
    bulles: [
      { texte: 'cocor', x: 33, bas: 47.5, dx: 0, de: 2.05, a: 3.1 },
      { texte: 'pasLui', x: 34.5, bas: 78, dx: 14, de: 7.05, a: 8.55 },
    ],
    titre: 11.9, haut: 4.4, couleur: '#c1503f', sons: SONS_3,
  },
  { bulles: [{ texte: 'dessin', x: 25, bas: 61, dx: 44, de: 5.55, a: 7 }], titre: 10.9, haut: 6.5, couleur: '#7a60b8', sons: SONS_4 },
  {
    bulles: [
      { texte: 'cigognes', x: 44, bas: 25, dx: 10, dessous: true, de: 2.05, a: 4 },
      { texte: 'pasSansLui', x: 50, bas: 53, dx: 0, de: 5, a: 6.6 },
    ],
    titre: 10.7, haut: 6.5, couleur: '#b9620f', sons: SONS_5,
  },
  {
    bulles: [
      { texte: 'appel', x: 34, bas: 43.5, dx: 14, de: 2.75, a: 4 },
      { texte: 'reponse', x: 62, bas: 76, dx: -20, de: 4.6, a: 5.9 },
    ],
    titre: 11.15, haut: 6.5, couleur: '#1f857e', sons: SONS_6,
  },
  { bulles: [{ texte: 'attends', x: 24.5, bas: 55, dx: 22, de: 5.35, a: 6.75 }], titre: 10.75, haut: 6.5, couleur: '#4a59a8', sons: SONS_7 },
  { bulles: [{ texte: 'jeTeVois', x: 37, bas: 43.5, dx: 0, de: 4.6, a: 6 }], titre: 11.4, haut: 6.5, couleur: '#3a7fa8', sons: SONS_8 },
  {
    bulles: [
      { texte: 'tuEsVenu', x: 74, bas: 62.5, dx: -8, de: 6.35, a: 7.7 },
      { texte: 'appris', x: 35, bas: 63, dx: 30, de: 9.7, a: 11.75 },
      { texte: 'merci', x: 35, bas: 63, dx: 30, de: 12, a: 13.95 },
    ],
    titre: 18.25, haut: 6.5, couleur: '#c4402f', sons: SONS_9,
  },
]
