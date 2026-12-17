// Invitation à jouer (v0.39) : quand les cœurs tombent à 2 ou moins pendant un exercice, l'accueil le signale UNE fois
// au retour, en animant les cartes de jeu encore ouvertes (Jeu du jour, jeu bonus). Jamais alarmiste : « +1 cœur à gagner ».
export const INVITE_MAX = 2
export const INVITE_KEY = 'barza.coeurs.invite'

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const def = (): Store | undefined => { try { return localStorage } catch { return undefined } }

/** À appeler après chaque cœur perdu : retient le jour si le reste est ≤ 2. */
export function markInvite(remaining: number, day: string, store: Store | undefined = def()): void {
  if (remaining > INVITE_MAX) return
  try { store?.setItem(INVITE_KEY, day) } catch { /* stockage indisponible */ }
}

/** Au retour sur l'accueil : consomme le signal (une seule fois). Vrai si posé aujourd'hui et si les cœurs actuels sont encore ≤ 2
 *  (une fin d'exercice à 75 % rend des cœurs : alors, rien). */
export function takeInvite(day: string, count: number, store: Store | undefined = def()): boolean {
  let flag: string | null = null
  try { flag = store?.getItem(INVITE_KEY) ?? null; if (flag !== null) store?.removeItem(INVITE_KEY) } catch { /* stockage indisponible */ }
  return flag === day && count <= INVITE_MAX
}
