// Règles de la page Social : la ligue (rangs, groupes de 20, XP de la semaine) et le défi à deux.
// Logique pure : aucune lecture de la base ni du réseau.

export const RANGS = ['bronze', 'argent', 'or', 'platine', 'rubis', 'diamant'] as const
export type RangId = (typeof RANGS)[number]

export const TAILLE_GROUPE = 20

/** Combien montent et combien descendent le dimanche soir, pour chaque rang. */
export const MOUVEMENTS: Record<RangId, { montent: number; descendent: number }> = {
  bronze: { montent: 10, descendent: 0 },
  argent: { montent: 7, descendent: 3 },
  or: { montent: 5, descendent: 3 },
  platine: { montent: 5, descendent: 3 },
  rubis: { montent: 3, descendent: 3 },
  diamant: { montent: 0, descendent: 5 },
}

export interface Joueur {
  id: string
  nom: string
  couleur: Foulard
  xp: number
  /** XP gagnées aujourd'hui. */
  jour: number
  moi?: boolean
}

export const FOULARDS = ['leo', 'ana', 'mihai', 'ines', 'tomas', 'noa', 'vera'] as const
export type Foulard = (typeof FOULARDS)[number]

export type Zone = 'montee' | 'maintien' | 'descente'

/** Classement par XP, la première place d'abord. À égalité, l'ordre d'arrivée est gardé. */
export function classer<T extends { xp: number }>(joueurs: readonly T[]): T[] {
  return [...joueurs].sort((a, b) => b.xp - a.xp)
}

/** Zone d'une place (1 = première) dans un groupe d'un rang donné. */
export function zoneDe(place: number, rang: RangId, taille = TAILLE_GROUPE): Zone {
  const { montent, descendent } = MOUVEMENTS[rang]
  if (place <= montent) return 'montee'
  if (place > taille - descendent) return 'descente'
  return 'maintien'
}

/** Rang de la semaine suivante, d'après la place obtenue. */
export function rangSuivant(rang: RangId, place: number, taille = TAILLE_GROUPE): RangId {
  const zone = zoneDe(place, rang, taille)
  const i = RANGS.indexOf(rang)
  if (zone === 'montee') return RANGS[Math.min(i + 1, RANGS.length - 1)]
  if (zone === 'descente') return RANGS[Math.max(i - 1, 0)]
  return rang
}

/** XP qu'il manque pour passer devant le dernier qui monte ; 0 si l'on y est déjà ou si le rang n'a pas de montée. */
export function xpPourMonter(classement: readonly Joueur[], rang: RangId): number {
  const place = classement.findIndex((j) => j.moi) + 1
  const { montent } = MOUVEMENTS[rang]
  if (!place || !montent || place <= montent) return 0
  return classement[montent - 1].xp - classement[place - 1].xp + 1
}

/** Jour de la semaine de ligue : 0 = lundi, 6 = dimanche. */
export function jourDeSemaine(date: Date): number {
  return (date.getDay() + 6) % 7
}

/** Jours qui restent après aujourd'hui avant la fin de la semaine (dimanche soir). */
export function joursRestants(date: Date): number {
  return 6 - jourDeSemaine(date)
}

/** Répartit les XP de la semaine entre les jours écoulés ; les jours à venir restent à zéro. */
export function xpParJour(total: number, aujourdhui: number, jour: number): number[] {
  const poids = [32, 41, 51, 30, 28, 26]
  const avant = poids.slice(0, jour)
  const somme = avant.reduce((a, b) => a + b, 0)
  const reste = jour === 0 ? 0 : total - aujourdhui
  const jours = [0, 0, 0, 0, 0, 0, 0]
  avant.forEach((p, i) => (jours[i] = Math.floor((reste * p) / somme)))
  jours[jour] = total - jours.reduce((a, b) => a + b, 0)
  return jours
}

// Défi à deux : 5 questions chacun, à son heure ; les réussites s'additionnent.
export const QUESTIONS_PAR_JOUEUR = 5
export const SEUIL_COFFRE = 8
export const JOURS_DEFI = 7

export function defiGagne(reussites: number): boolean {
  return reussites >= SEUIL_COFFRE
}
