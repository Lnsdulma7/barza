// Dictée (Storklang v8) : reconnaissance vocale du téléphone, app Android seulement pour l'instant.
// Dans le navigateur on n'y touche pas : le service de dictée du navigateur peut envoyer l'audio à un tiers (choix de Léo, 2026-12-22).
// Particularités du plugin Android (8.0.0) : `stop()` ne se résout jamais (on ne l'attend pas) et le service peut s'arrêter seul
// (silence, erreur) : on surveille `isListening()` en plus de l'événement `listeningState`.
import { Capacitor } from '@capacitor/core'

type Plugin = typeof import('@capacitor-community/speech-recognition').SpeechRecognition

export type DictationError = 'refuse' | 'autre'
/** Pourquoi l'écoute s'est arrêtée : demandé (ou fin de phrase) ou service tombé sans rien entendre. */
export type DictationEnd = 'fin' | 'rien'

export interface Dictation {
  /** Arrête l'écoute. `late` = garder les derniers mots reconnus encore en route (faux quand on envoie le message). */
  stop: (late?: boolean) => void
}

const LATE_MS = 400
const WATCH_MS = 600

async function plugin(): Promise<Plugin> {
  return (await import('@capacitor-community/speech-recognition')).SpeechRecognition
}

/** Vrai si l'app Android sait dicter (service de reconnaissance présent). */
export async function canDictate(): Promise<boolean> {
  if (Capacitor.getPlatform() !== 'android') return false
  try {
    return (await (await plugin()).available()).available
  } catch {
    return false
  }
}

/**
 * Démarre l'écoute en roumain. `onText` reçoit le texte reconnu au fur et à mesure ; `onEnd` est appelé UNE fois quand l'écoute
 * s'arrête (par `stop()`, par le silence ou par une erreur). Lève 'refuse' si le micro est refusé, 'autre' si le service ne démarre pas.
 */
export async function startDictation(onText: (text: string) => void, onEnd: (why: DictationEnd) => void): Promise<Dictation> {
  const sr = await plugin()
  const perm = await sr.requestPermissions()
  if (perm.speechRecognition !== 'granted') throw 'refuse' satisfies DictationError

  let heard = false
  let accepting = true
  let ended = false
  let watch: ReturnType<typeof setInterval> | undefined
  const handles = await Promise.all([
    sr.addListener('partialResults', ({ matches }) => {
      if (accepting && matches[0]) { heard = true; onText(matches[0]) }
    }),
    sr.addListener('listeningState', ({ status }) => { if (status === 'stopped') finish(true) }),
  ])

  /** Une seule fois : prévient l'écran tout de suite, retire les écouteurs après un court délai (derniers mots). */
  function finish(late: boolean) {
    if (ended) return
    ended = true
    clearInterval(watch)
    if (!late) accepting = false
    onEnd(heard ? 'fin' : 'rien')
    setTimeout(() => { accepting = false; void Promise.all(handles.map((h) => h.remove())) }, late ? LATE_MS : 0)
  }

  try {
    await sr.start({ language: 'ro-RO', maxResults: 1, partialResults: true, popup: false })
  } catch {
    ended = true
    await Promise.all(handles.map((h) => h.remove()))
    throw 'autre' satisfies DictationError
  }
  watch = setInterval(() => {
    void sr.isListening().then(({ listening }) => { if (!listening) finish(true) }).catch(() => finish(true))
  }, WATCH_MS)
  return {
    stop: (late = true) => {
      void sr.stop().catch(() => undefined)
      finish(late)
    },
  }
}
