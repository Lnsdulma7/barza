// Scène 1, « La roulade » (2026-12-23) : roulé-boulé, bulle, départ en courant. Déroulé dans deroule.ts, dessins dans dessins.ts.
import { doux } from '../film/temps'
import { derouler, imageA, positionA } from './deroule'
import { plume, poussiere } from './dessins'
import { chargerRoulade, ROULADE } from './images'
import type { Scene } from './scene'

/** Temps que met la plume à se poser, après le départ de Barza. */
const REPOS = 2.5

export function roulade(texte: string): Scene {
  const d = derouler(ROULADE, texte)
  return {
    charger: chargerRoulade,
    gardees: 30,
    calques: [{
      cote: 7, pixels: 720, milieu: [0, -2.517], pivot: '50% 86%',
      image: (t) => imageA(ROULADE, d, t),
      pose: (t, demi) => {
        // Il s'étire quand il file.
        const file = doux((t - d.depart) / 0.2)
        return { x: positionA(d, t, demi), penche: -7 * file, etire: 1 + 0.1 * file }
      },
    }],
    dessous: (t, demi) => poussiere(d, t, demi) + plume(d, t),
    bulle: { texte, ouvre: d.bulle, ferme: d.bond, y: -4.75, pointe: -0.3 },
    sons: [
      { a: 0, motif: 'culbute' },
      { a: d.bulle - 0.08, motif: 'bulle' },
      { a: d.bulle - 0.05, motif: 'encouragement' },
      { a: d.bond, motif: 'bond' },
      { a: d.course, motif: 'detale' },
    ],
    repos: d.depart + REPOS,
    // L'aile levée, une fois la poussière retombée.
    fixe: d.bulle + 1,
  }
}
