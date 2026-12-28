// Recherche des mises à jour du service worker. Sur Android l'app installée reste souvent ouverte en arrière-plan : sans rechargement,
// le navigateur ne cherche pas de nouvelle version et le téléphone reste sur l'ancienne. On force donc la recherche au retour sur
// l'app et toutes les heures (guide vite-plugin-pwa « Periodic SW updates »).

export interface UpdatableRegistration {
  installing: unknown
  update(): Promise<unknown>
}

export interface CheckerOptions {
  /** Écart minimal entre deux recherches (ms). */
  minGapMs?: number
  online?: () => boolean
  now?: () => number
}

/** Retourne la fonction à appeler au retour sur l'app et à chaque heure : elle ne cherche pas pendant une installation, hors connexion, ni trop souvent. */
export function makeUpdateChecker(reg: UpdatableRegistration, { minGapMs = 5 * 60_000, online = () => navigator.onLine, now = Date.now }: CheckerOptions = {}) {
  let last = -Infinity
  return async function check(): Promise<boolean> {
    if (reg.installing || !online()) return false
    const t = now()
    if (t - last < minGapMs) return false
    last = t
    try {
      await reg.update()
      return true
    } catch {
      return false
    }
  }
}
