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

/** Vrai si la version `latest` (« 0.309.0 ») est plus récente que `current`. */
export function isNewerVersion(latest: string, current: string): boolean {
  const a = latest.split('.').map(Number)
  const b = current.split('.').map(Number)
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0)
    if (d !== 0) return d > 0
  }
  return false
}

/** Dernière version en ligne, lue sans passer par le cache (null hors connexion ou en cas d'erreur). */
export async function fetchLatestVersion(baseUrl: string): Promise<string | null> {
  try {
    const res = await fetch(`${baseUrl}version.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return null
    const data = (await res.json()) as { version?: unknown }
    return typeof data.version === 'string' ? data.version : null
  } catch {
    return null
  }
}

/**
 * Réparation : retire le service worker et vide les caches de l'app, puis recharge depuis le réseau.
 * La progression (IndexedDB) n'est pas touchée. À n'appeler qu'en ligne : la version se retélécharge ensuite.
 */
export async function repairApp(): Promise<void> {
  const regs = (await navigator.serviceWorker?.getRegistrations?.()) ?? []
  await Promise.all(regs.map((r) => r.unregister()))
  if ('caches' in globalThis) await Promise.all((await caches.keys()).map((k) => caches.delete(k)))
  location.reload()
}
