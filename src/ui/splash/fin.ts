// Fin de l'animation d'ouverture (v0.35) : les apparitions de l'accueil (mini duel, jeu bonus) l'attendent pour ne pas
// se jouer derrière elle. Résolue au plus tard après 4 s, au cas où l'ouverture ne serait pas montée.
let done!: () => void
const fin = new Promise<void>((r) => { done = r; setTimeout(r, 4000) })
export const finOuverture = () => done()
export const ouvertureFinie = () => fin
