// Diagnostic de fluidité : enregistre pendant quelques dizaines de secondes ce qui bloque l'écran, puis fabrique un rapport
// texte à copier. Rien n'est envoyé nulle part : le rapport reste sur le téléphone jusqu'à ce qu'on le colle.
import { db } from '../db/db'
import { lancementsRecents } from '../lancement'

const DUREE_S = 45

interface Blocage {
  /** Écran affiché (hash de l'adresse) et répartition script / rendu en ms. */
  ecran: string
  script: number
  rendu: number
  /** Instant (s depuis le début du diagnostic) et durée du blocage (ms). */
  at: number
  ms: number
  bloquant: number
  scripts: string[]
}

export interface Rapport { texte: string }

let enCours = false

/** Lance l'enregistrement ; renvoie le rapport à la fin. `onTick` reçoit les secondes restantes. */
export async function lancerDiagnostic(onTick: (restant: number) => void): Promise<Rapport> {
  if (enCours) throw new Error('déjà en cours')
  enCours = true
  const debut = performance.now()
  const blocages: Blocage[] = []
  const evenements: { at: number; type: string; ms: number; ecran: string; cible: string }[] = []
  const observers: PerformanceObserver[] = []
  // Écran affiché à chaque instant : on note chaque changement d'adresse.
  const ecrans: { t: number; hash: string }[] = [{ t: 0, hash: location.hash || '#/' }]
  const surHash = () => ecrans.push({ t: performance.now() - debut, hash: location.hash || '#/' })
  addEventListener('hashchange', surHash)
  const ecranA = (ms: number) => [...ecrans].reverse().find((x) => x.t <= ms - 0)?.hash ?? '?'
  const observe = (type: string, cb: (e: PerformanceEntry) => void, extra: object = {}) => {
    try {
      const o = new PerformanceObserver((l) => l.getEntries().forEach(cb))
      o.observe({ type, buffered: false, ...extra } as PerformanceObserverInit)
      observers.push(o)
      return true
    } catch { return false }
  }
  const aLoaf = observe('long-animation-frame', (e) => {
    const f = e as PerformanceEntry & { renderStart?: number; blockingDuration?: number; scripts?: { sourceURL?: string; sourceFunctionName?: string; invoker?: string; duration: number }[] }
    const fin = e.startTime + e.duration
    blocages.push({
      ecran: ecranA(e.startTime - debut),
      script: Math.round((f.scripts ?? []).reduce((n, x) => n + x.duration, 0)),
      rendu: f.renderStart ? Math.round(fin - f.renderStart) : 0,
      at: Math.round((e.startTime - debut) / 100) / 10,
      ms: Math.round(e.duration),
      bloquant: Math.round(f.blockingDuration ?? 0),
      scripts: (f.scripts ?? []).filter((s) => s.duration >= 20).slice(0, 3).map((s) => `${Math.round(s.duration)} ms ${s.sourceFunctionName || s.invoker || '?'} ${(s.sourceURL ?? '').split('/').pop()}`),
    })
  })
  const aTask = aLoaf ? false : observe('longtask', (e) => blocages.push({ ecran: ecranA(e.startTime - debut), script: Math.round(e.duration), rendu: 0, at: Math.round((e.startTime - debut) / 100) / 10, ms: Math.round(e.duration), bloquant: Math.round(e.duration), scripts: [] }))
  observe('event', (e) => {
    const cible = (e as PerformanceEntry & { target?: Element | null }).target
    evenements.push({ at: Math.round((e.startTime - debut) / 100) / 10, type: e.name, ms: Math.round(e.duration), ecran: ecranA(e.startTime - debut), cible: cible ? `${cible.tagName.toLowerCase()}.${String(cible.getAttribute?.('class') ?? '').split(' ').slice(0, 2).join('.')}` : '?' })
  }, { durationThreshold: 100 })

  // Cadence d'affichage : nombre d'images par seconde, seconde par seconde.
  const fps: number[] = []
  let images = 0
  let actif = true
  const tic = () => { images++; if (actif) requestAnimationFrame(tic) }
  requestAnimationFrame(tic)
  const pastille = document.createElement('div')
  pastille.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;background:#222;color:#fff;padding:6px 12px;border-radius:14px;font:13px sans-serif;pointer-events:none'
  document.body.appendChild(pastille)
  for (let s = DUREE_S; s > 0; s--) {
    onTick(s)
    pastille.textContent = `Diagnostic : ${s} s, navigue dans l'app`
    images = 0
    await new Promise((r) => setTimeout(r, 1000))
    fps.push(images)
  }
  actif = false
  pastille.remove()
  observers.forEach((o) => o.disconnect())
  removeEventListener('hashchange', surHash)
  enCours = false

  const tables = await tailles()
  const memoire = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
  const estimation = await navigator.storage?.estimate?.().catch(() => undefined)
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } }
  const pires = [...blocages].sort((a, b) => b.ms - a.ms).slice(0, 12)
  const lents = fps.map((n, i) => ({ s: i, n })).filter((x) => x.n < 40)
  const reg = await navigator.serviceWorker?.getRegistration?.().catch(() => undefined)
  const etatSw = reg ? `enregistré (${reg.active ? 'actif' : 'pas actif'}${reg.installing ? ', installation en cours' : ''}${reg.waiting ? ', mise à jour en attente' : ''})` : 'non enregistré'
  const noms = 'caches' in globalThis ? await caches.keys().catch(() => [] as string[]) : []
  const lignes = [
    `Diagnostic Barza ${__APP_VERSION__} — ${new Date().toISOString()}`,
    `Appareil : ${nav.userAgent}`,
    `Cœurs ${nav.hardwareConcurrency ?? '?'}, mémoire ${nav.deviceMemory ?? '?'} Go, tas JS ${memoire ? Math.round(memoire.usedJSHeapSize / 1e6) + ' Mo' : '?'}, stockage ${estimation?.usage ? Math.round(estimation.usage / 1e6) + ' Mo' : '?'}`,
    `Service worker : ${navigator.serviceWorker?.controller ? 'actif' : 'absent'} ; mode : ${matchMedia('(display-mode: standalone)').matches ? 'app installée' : 'navigateur'}`,
    `Service worker (détail) : ${etatSw} ; caches : ${noms.length ? noms.join(', ') : 'aucun'}`,
    `Images/s : médiane ${[...fps].sort((a, b) => a - b)[Math.floor(fps.length / 2)] ?? '?'}, min ${Math.min(...fps)}, secondes sous 40 : ${lents.length}/${fps.length}`,
    `Blocages (${aLoaf ? 'images longues' : aTask ? 'tâches longues' : 'mesure indisponible'}) : ${blocages.length}, total ${blocages.reduce((n, b) => n + b.ms, 0)} ms`,
    ...pires.map((b) => `  t=${b.at}s ${b.ecran} ${b.ms} ms (script ${b.script}, rendu ${b.rendu}, bloquant ${b.bloquant}) ${b.scripts.join(' | ')}`),
    `Par écran (blocages) : ${parEcran(blocages.map((b) => [b.ecran, b.ms]))}`,
    `Par écran (touches lentes) : ${parEcran(evenements.map((e) => [e.ecran, e.ms]))}`,
    `Lenteurs de réaction (>100 ms) : ${evenements.length}`,
    ...[...evenements].sort((a, b) => b.ms - a.ms).slice(0, 10).map((e) => `  t=${e.at}s ${e.ecran} ${e.type} ${e.ms} ms sur ${e.cible}`),
    `Données : ${tables}`,
    `Derniers lancements (ms depuis le début du chargement) :`,
    ...lancementsRecents().map((l) => `  ${l}`),
  ]
  return { texte: lignes.join('\n') }
}

async function tailles(): Promise<string> {
  try {
    const noms = ['cards', 'reviewLog', 'attempts', 'xpLog', 'errors', 'packs', 'skills', 'achievements', 'journal'] as const
    const n = await Promise.all(noms.map((t) => db.table(t).count()))
    return noms.map((t, i) => `${t} ${n[i]}`).join(', ')
  } catch { return 'illisibles' }
}

/** « écran : nombre, total ms », du plus lourd au plus léger. */
function parEcran(lignes: [string, number][]): string {
  const m = new Map<string, { n: number; ms: number }>()
  for (const [ecran, ms] of lignes) { const e = m.get(ecran) ?? { n: 0, ms: 0 }; e.n++; e.ms += ms; m.set(ecran, e) }
  return [...m].sort((a, b) => b[1].ms - a[1].ms).slice(0, 8).map(([k, v]) => `${k} ${v.n}× ${v.ms} ms`).join(' ; ') || 'aucun'
}
