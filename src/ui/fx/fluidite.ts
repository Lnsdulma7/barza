// Fluidité mesurée : sur un téléphone qui peine, une scène animée en continu retarde chaque toucher. On regarde l'arrivée des
// images pendant les premières secondes d'un écran animé ; si trop d'images sont en retard, l'écran se met en pose calme.
// Le résultat est retenu quelques jours sur l'appareil pour ne pas faire subir la scène animée à chaque ouverture.

/** Une image est « en retard » au-delà de cette durée (ms) : moins de 30 images par seconde. */
export const IMAGE_EN_RETARD_MS = 34
/** Part d'images en retard à partir de laquelle l'appareil est jugé lent. */
export const PART_EN_RETARD = 0.2
/** Images minimales pour conclure : on ne juge pas sur un instant. */
export const IMAGES_MIN = 60
export const DUREE_MESURE_MS = 6000
export const MEMOIRE_MS = 3 * 24 * 3600 * 1000

/** Vrai si les durées entre images (ms) montrent un appareil qui n'arrive pas à suivre. */
export function estLent(durees: readonly number[]): boolean {
  if (durees.length < IMAGES_MIN) return false
  const enRetard = durees.filter((d) => d > IMAGE_EN_RETARD_MS).length
  return enRetard / durees.length >= PART_EN_RETARD
}

/** Vrai si un verdict « lent » a été retenu il y a moins de `MEMOIRE_MS`. */
export function lenteRetenue(cle: string, maintenant = Date.now()): boolean {
  try {
    const depuis = Number(localStorage.getItem(cle))
    return depuis > 0 && maintenant - depuis < MEMOIRE_MS
  } catch {
    return false
  }
}

/**
 * Mesure l'arrivée des images pendant `DUREE_MESURE_MS`, puis appelle `onLent` si l'appareil est lent (et le retient sous `cle`).
 * Une mesure est abandonnée si l'app passe en arrière-plan (les images s'arrêtent alors, ce n'est pas de la lenteur).
 * Renvoie la fonction qui arrête la mesure.
 */
export function mesurerFluidite(cle: string, onLent: () => void): () => void {
  let raf = 0
  let dernier = 0
  let debut = 0
  const durees: number[] = []
  let arrete = false
  const arreter = () => {
    arrete = true
    cancelAnimationFrame(raf)
    document.removeEventListener('visibilitychange', abandon)
  }
  const abandon = () => { if (document.visibilityState === 'hidden') arreter() }
  const image = (t: number) => {
    if (arrete) return
    if (!debut) debut = t
    // La première seconde sert à l'installation de l'écran : on ne la compte pas.
    else if (dernier && t - debut > 1000) durees.push(t - dernier)
    dernier = t
    if (t - debut < DUREE_MESURE_MS) { raf = requestAnimationFrame(image); return }
    arreter()
    if (estLent(durees)) {
      try { localStorage.setItem(cle, String(Date.now())) } catch { /* stockage indisponible : le verdict vaut pour cette ouverture */ }
      onLent()
    }
  }
  document.addEventListener('visibilitychange', abandon)
  raf = requestAnimationFrame(image)
  return arreter
}

/** Un toucher est « lent » au-delà de cette durée de réaction (ms), attente comprise. */
export const TOUCHER_LENT_MS = 150
/** Nombre de touchers lents pendant l'ouverture de l'écran à partir duquel l'appareil est jugé lent. */
export const TOUCHERS_LENTS_MIN = 2

/** Vrai si assez de touchers distincts (un par `interactionId`) ont été lents. */
export function tropDeTouchersLents(lents: ReadonlySet<number>): boolean {
  return lents.size >= TOUCHERS_LENTS_MIN
}

/**
 * Surveille la réaction aux touchers tant que l'écran est ouvert : quand `TOUCHERS_LENTS_MIN` touchers ont mis plus de
 * `TOUCHER_LENT_MS` à réagir, appelle `onLent` (et retient le verdict sous `cle`). Ce que la personne ressent compte plus
 * que le nombre d'images par seconde. Renvoie la fonction qui arrête la surveillance.
 */
export function surveillerToucherLents(cle: string, onLent: () => void): () => void {
  if (typeof PerformanceObserver === 'undefined') return () => undefined
  const lents = new Set<number>()
  let obs: PerformanceObserver | undefined
  try {
    obs = new PerformanceObserver((liste) => {
      for (const e of liste.getEntries() as (PerformanceEntry & { interactionId?: number })[]) {
        if (!e.interactionId || e.duration < TOUCHER_LENT_MS) continue
        lents.add(e.interactionId)
      }
      if (!tropDeTouchersLents(lents)) return
      obs?.disconnect()
      try { localStorage.setItem(cle, String(Date.now())) } catch { /* stockage indisponible : le verdict vaut pour cette ouverture */ }
      onLent()
    })
    obs.observe({ type: 'event', durationThreshold: 104 } as PerformanceObserverInit)
  } catch {
    return () => undefined
  }
  return () => obs?.disconnect()
}
