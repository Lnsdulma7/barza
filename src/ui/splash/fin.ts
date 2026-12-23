// Fin de l'animation d'ouverture (v0.35) : les apparitions de l'accueil (mini duel) l'attendent pour ne pas
// se jouer derrière elle. Résolue au plus tard après 4 s, au cas où l'ouverture ne serait pas montée.
// v0.36 : elles attendent aussi la page « jour de fête » quand elle s'ouvre (holdFete / finPageFete) ; sans page de fête
// annoncée dans les 1,5 s qui suivent l'ouverture, on n'attend pas plus.
let done!: () => void
const fin = new Promise<void>((r) => { done = r; setTimeout(r, 4000) })
export const finOuverture = () => done()
/** L'écran d'ouverture est fermé (la scène d'intro du premier lancement démarre ici). */
export const pliFini = fin

let held = false
let feteDone!: () => void
const fete = new Promise<void>((r) => { feteDone = r })
void fin.then(() => setTimeout(() => { if (!held) feteDone() }, 1500))
/** La page de fête va s'ouvrir : les apparitions l'attendront. */
export const holdFete = () => { held = true }
/** Page de fête fermée (ou rien à montrer). */
export const finPageFete = () => feteDone()

/** Écran d'ouverture et page de fête terminés (les pages d'arrivée démarrent ici). */
export const fetesFinies = () => fin.then(() => fete)

// v0.40 : les pages d'arrivée passent après la fête. Libérées par finArrivee() ; au plus 10 s après la fête si rien ne les annonce.
let arrDone!: () => void
const arr = new Promise<void>((r) => { arrDone = r })
void fetesFinies().then(() => setTimeout(arrDone, 10_000))
/** Pages d'arrivée terminées (ou rien à montrer). */
export const finArrivee = () => arrDone()

export const ouvertureFinie = () => fetesFinies().then(() => arr)
