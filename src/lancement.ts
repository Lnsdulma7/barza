import { APP_VERSION } from './app-version'
// Mesure du démarrage : à chaque ouverture, on note en ms depuis le début du chargement quand le premier affichage a lieu,
// quand l'app est montée et quand les packs sont prêts. Les 6 derniers lancements sont gardés pour le diagnostic de fluidité.
const CLE = 'barza.lancements'
const etapes: Record<string, number> = {}

/** Note qu'une étape du démarrage vient d'avoir lieu. */
export function marquerLancement(etape: string): void {
  etapes[etape] = Math.round(performance.now())
}

export function lancementsRecents(): string[] {
  try { return JSON.parse(localStorage.getItem(CLE) ?? '[]') as string[] } catch { return [] }
}

function enregistrer(fcp: number, lcp: number): void {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const ligne = [
    new Date().toISOString().slice(5, 16),
    `v${APP_VERSION}`,
    nav?.type ?? '?',
    `réponse ${Math.round(nav?.responseEnd ?? 0)}`,
    `1er affichage ${fcp}`,
    `app montée ${etapes.montage ?? '?'}`,
    `packs prêts ${etapes.packs ?? '?'}`,
    `plus grand affichage ${lcp}`,
    `service worker ${navigator.serviceWorker?.controller ? 'actif' : 'absent'}`,
  ].join(' | ')
  try { localStorage.setItem(CLE, JSON.stringify([ligne, ...lancementsRecents()].slice(0, 6))) } catch { /* stockage plein : pas de mesure */ }
}

/** À appeler une fois au démarrage : enregistre la ligne du lancement quand la page s'est calmée. */
export function suivreLancement(): void {
  let fcp = 0
  let lcp = 0
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'first-contentful-paint') fcp = Math.round(e.startTime) })).observe({ type: 'paint', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { lcp = Math.round(e.startTime) })).observe({ type: 'largest-contentful-paint', buffered: true })
  } catch { /* mesure indisponible sur ce navigateur */ }
  setTimeout(() => enregistrer(fcp, lcp), 8000)
}
