// « Quitter et garder ma place » (H2) : la session en cours est gardée sur le téléphone, par écran.
const KEY = 'barza.pause'

export interface Paused<T = unknown> { route: string; question: number; at: number; kind: string; label: string; data: T }

export function savePaused<T>(p: Omit<Paused<T>, 'at'>) {
  localStorage.setItem(KEY, JSON.stringify({ ...p, at: Date.now() }))
}
/**
 * Une session mise en pause avant la v0.67 (schéma 3) porte les anciens noms de sens et d'exercices :
 * on les rend neutres à la lecture, sinon ses réponses ne rapporteraient pas d'XP.
 */
function neutralNames(raw: string): string {
  return raw
    .replaceAll('"qcm-ro-fr"', '"qcm-rec"').replaceAll('"qcm-fr-ro"', '"qcm-prod"')
    .replaceAll('"ro-fr"', '"rec"').replaceAll('"fr-ro"', '"prod"')
    .replaceAll('#ro-fr"', '#rec"').replaceAll('#fr-ro"', '#prod"')
}
export function readPaused<T = unknown>(): Paused<T> | undefined {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(neutralNames(raw)) as Paused<T>) : undefined
  } catch {
    return undefined
  }
}
/** Session gardée pour cet écran, retirée du stockage (une seule reprise). */
export function takePaused<T = unknown>(route: string): Paused<T> | undefined {
  const p = readPaused<T>()
  if (!p || p.route !== route) return undefined
  localStorage.removeItem(KEY)
  return p
}
export function clearPaused() {
  localStorage.removeItem(KEY)
}
