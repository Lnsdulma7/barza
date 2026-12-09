// Prononciation par la synthèse vocale du système (voix roumaine de Google sur Android).
import { db, DEFAULT_SETTINGS } from '../db/db'
import { afterSfx } from './sfx'

let voices: SpeechSynthesisVoice[] = []
function loadVoices() {
  voices = window.speechSynthesis?.getVoices() ?? []
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Lit un texte roumain avec la voix et le débit choisis dans les réglages. */
export async function speakRo(text: string, opts: { slower?: boolean; pitch?: number; rate?: number } = {}) {
  if (!canSpeak()) return
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ro-RO'
  u.rate = (opts.slower ? Math.max(0.5, s.speechRate - 0.25) : s.speechRate) * (opts.rate ?? 1)
  // Voix des alliés (v0.12) : même voix système, hauteur et débit propres à chacun.
  if (opts.pitch) u.pitch = opts.pitch
  const voice = voices.find((v) => v.voiceURI === s.voiceURI) ?? voices.find((v) => v.lang.replace('_', '-').startsWith('ro'))
  if (voice) u.voice = voice
  await afterSfx()
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

/** Voix roumaines installées sur l'appareil (la liste arrive parfois en différé). */
export async function romanianVoices(waitMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!canSpeak()) return []
  const pick = () => voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ro'))
  if (!voices.length) loadVoices()
  if (voices.length) return pick()
  await new Promise<void>((resolve) => {
    const done = () => resolve()
    window.speechSynthesis.addEventListener?.('voiceschanged', done, { once: true })
    setTimeout(done, waitMs)
  })
  loadVoices()
  return pick()
}

/** Petite vibration si l'option est active (API Vibration). */
export async function buzz(pattern: number | number[]) {
  if (!navigator.vibrate) return
  const s = await db.settings.get('me')
  if (s?.vibrations ?? DEFAULT_SETTINGS.vibrations) navigator.vibrate(pattern)
}
