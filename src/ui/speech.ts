// Prononciation par la synthèse vocale du système (voix de Google sur Android), dans la langue apprise.
import { db, DEFAULT_SETTINGS } from '../db/db'
import { afterSfx } from './sfx'
import { chrono } from '../engine/chrono'
import { firstOfAccent } from '../engine/voix'
import { getTargetLang, type LangCode } from '../engine/langs'

/** Code de langue demandé à la synthèse vocale pour chaque langue apprise. */
const SPEECH_LANG: Record<LangCode, string> = { ro: 'ro-RO', en: 'en-US', fr: 'fr-FR', es: 'es-ES', de: 'de-DE', it: 'it-IT', ru: 'ru-RU', pl: 'pl-PL', el: 'el-GR', uk: 'uk-UA', sw: 'sw-TZ', ja: 'ja-JP', zh: 'zh-CN', ko: 'ko-KR' }
const isLang = (v: Pick<SpeechSynthesisVoice, 'lang'>, lang: LangCode) => v.lang.replace('_', '-').toLowerCase().startsWith(lang)

/** Crochets de début et de fin de voix (la musique des mini-jeux baisse pendant la voix). */
export const speechHooks: { start: () => void; end: () => void } = { start: () => {}, end: () => {} }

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

let ticket = 0

/** Coupe net la lecture en cours (ou sur le point de partir). Appelé par « Continuer » (2026-12-10). */
export function stopSpeech() {
  ticket += 1
  if (canSpeak()) window.speechSynthesis.cancel()
}

/** Voix d'homme ou de femme pour les alliés : voix dédiée si l'appareil en a une, sinon hauteur. */
export type VoiceGender = 'm' | 'f'
const MALE_HINT = /\b(male|man|bărbat|barbat|masculin)\b|#male/i
const FEMALE_HINT = /\b(female|woman|femeie|feminin)\b|#female/i

/** Voix de la langue la plus proche du genre voulu ; `undefined` si rien ne le distingue. */
export function voiceForGender<V extends Pick<SpeechSynthesisVoice, 'name' | 'voiceURI' | 'lang'>>(list: V[], gender: VoiceGender, lang: LangCode = 'ro'): V | undefined {
  const mine = list.filter((v) => isLang(v, lang))
  const hint = gender === 'm' ? MALE_HINT : FEMALE_HINT
  return mine.find((v) => hint.test(`${v.name} ${v.voiceURI}`))
}

/**
 * Hauteur effective pour un allié. La voix roumaine de Google sur Android est féminine : sans voix
 * d'homme sur l'appareil, la hauteur du fichier (nettement plus grave pour les hommes) fait le travail.
 * Avec une vraie voix d'homme, on la garde naturelle.
 */
export function allyPitch(pitch: number, gender: VoiceGender | undefined, hasGenderVoice: boolean): number {
  if (gender === 'm' && hasGenderVoice) return 1
  return pitch
}

/** Lit un texte dans la langue apprise (ou dans `opts.lang` : le test de voix et de niveau restent en roumain) avec la voix et le débit choisis dans les réglages. */
export async function speakTarget(text: string, opts: { slower?: boolean; pitch?: number; rate?: number; gender?: VoiceGender; lang?: LangCode } = {}) {
  if (!canSpeak()) return
  const mine = ++ticket
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  const lang = opts.lang ?? getTargetLang()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = SPEECH_LANG[lang]
  u.rate = (opts.slower ? Math.max(0.5, s.speechRate - 0.25) : s.speechRate) * (opts.rate ?? 1)
  // Voix des alliés (v0.12) : même voix système, hauteur et débit propres à chacun.
  const gendered = opts.gender ? voiceForGender(voices, opts.gender, lang) : undefined
  const pitch = opts.gender ? allyPitch(opts.pitch ?? 1, opts.gender, !!gendered) : opts.pitch
  if (pitch) u.pitch = pitch
  const voice = gendered ?? voices.find((v) => v.voiceURI === s.voices?.[lang]) ?? firstOfAccent(voices.filter((v) => isLang(v, lang)), s.accents?.[lang], lang) ?? voices.find((v) => isLang(v, lang))
  if (voice) u.voice = voice
  // Le temps d'écoute ne compte pas dans le rythme de la note de fin d'exercice.
  u.onstart = () => { chrono.pause(); speechHooks.start() }
  u.onend = u.onerror = () => { chrono.resume(); speechHooks.end() }
  await afterSfx()
  // « Continuer » touché pendant l'attente : on ne parle plus.
  if (mine !== ticket) return
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

/** Voix installées sur l'appareil pour une langue (la liste arrive parfois en différé). */
export async function voicesOfLang(lang: LangCode, waitMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!canSpeak()) return []
  const pick = () => voices.filter((v) => isLang(v, lang))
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

/** Voix roumaines installées sur l'appareil (le test de niveau reste en roumain). */
export const romanianVoices = (waitMs = 1500) => voicesOfLang('ro', waitMs)

/** Petite vibration si l'option est active (API Vibration). */
export async function buzz(pattern: number | number[]) {
  if (!navigator.vibrate) return
  const s = await db.settings.get('me')
  if (s?.vibrations ?? DEFAULT_SETTINGS.vibrations) navigator.vibrate(pattern)
}
