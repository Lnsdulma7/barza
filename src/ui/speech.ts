// Prononciation par la synthèse vocale du système (voix roumaine de Google sur Android).
import { db, DEFAULT_SETTINGS } from '../db/db'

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
export async function speakRo(text: string) {
  if (!canSpeak()) return
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ro-RO'
  u.rate = s.speechRate
  const voice = voices.find((v) => v.voiceURI === s.voiceURI) ?? voices.find((v) => v.lang.replace('_', '-').startsWith('ro'))
  if (voice) u.voice = voice
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

/** Petite vibration si l'option est active (API Vibration). */
export async function buzz(pattern: number | number[]) {
  if (!navigator.vibrate) return
  const s = await db.settings.get('me')
  if (s?.vibrations ?? DEFAULT_SETTINGS.vibrations) navigator.vibrate(pattern)
}
