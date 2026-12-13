// Chronomètre de la question affichée (note de fin d'exercice, composante « rythme »).
// Démarré quand une question apparaît, mis en pause pendant la lecture audio (synthèse vocale),
// lu une seule fois à l'enregistrement de la réponse. Une lecture sans démarrage renvoie `undefined`.
const MAX_MS = 120_000

let t0 = 0
let running = false
let paused = 0
let pauseAt = 0
let speaking = false
const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())

export const chrono = {
  start(now = clock()) {
    t0 = now
    running = true
    paused = 0
    // Lecture audio déjà en cours (question lue dès son affichage) : le chrono part en pause.
    pauseAt = speaking ? now : 0
  },
  pause(now = clock()) {
    speaking = true
    if (running && !pauseAt) pauseAt = now
  },
  resume(now = clock()) {
    speaking = false
    if (pauseAt) {
      paused += now - pauseAt
      pauseAt = 0
    }
  },
  /** Temps de réflexion écoulé (ms, audio exclu) sans arrêter le chrono : sablier (v0.16.3). `undefined` à l'arrêt. */
  peek(now = clock()): number | undefined {
    if (!running) return undefined
    return Math.max(0, now - t0 - paused - (pauseAt ? now - pauseAt : 0))
  },
  /** Temps de réflexion en ms (audio exclu), puis remise à zéro. */
  take(now = clock()): number | undefined {
    if (!running) return undefined
    const p = paused + (pauseAt ? now - pauseAt : 0)
    const ms = Math.min(MAX_MS, Math.max(0, Math.round(now - t0 - p)))
    running = false
    paused = 0
    pauseAt = 0
    return ms
  },
}
