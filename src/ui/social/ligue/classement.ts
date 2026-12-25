// Le classement d'exemple montré à l'écran, et les deux scènes qu'on peut rejouer (gagner ou perdre des places).
import { classer, type Foulard, type Joueur } from '../../../engine/social'
import { groupeExemple } from '../../../engine/social-exemples'

export type Scene = 'gain' | 'perte'

export interface Depart {
  /** Place de « moi » avant l'animation, comptée à partir de 0. */
  de: number
  xpAvant: number
  jourAvant: number
  /** XP des joueurs qui vont passer devant, avant leur gain. */
  autres: Record<string, number>
}

export function classement(pseudo: string, foulard: Foulard, scene: Scene | null): { joueurs: Joueur[]; depart?: Depart } {
  const groupe = groupeExemple(pseudo, foulard)
  if (scene !== 'gain') {
    const joueurs = classer(groupe)
    if (scene !== 'perte') return { joueurs }
    const autres = { [joueurs[3].id]: 1450, [joueurs[4].id]: 1390 }
    return { joueurs, depart: { de: 3, xpAvant: 1480, jourAvant: 240, autres } }
  }
  const avec = classer(groupe.map((j) => (j.moi ? { ...j, xp: 1580, jour: 340 } : j)))
  return { joueurs: avec, depart: { de: 7, xpAvant: 1240, jourAvant: 0, autres: {} } }
}
