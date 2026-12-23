// Choix de la voix de synthèse pour chaque langue apprise (Réglages > Voix).
import type { LangCode } from './langs'

/** Courte phrase d'accueil lue pour essayer une voix, dans la langue concernée. */
export const PHRASE_VOIX: Record<LangCode, string> = {
  ro: 'Bine ai venit în Moldova!',
  en: 'Welcome! Nice to meet you.',
  fr: 'Bienvenue ! Enchanté de te rencontrer.',
  es: '¡Bienvenido! Encantado de conocerte.',
  de: 'Willkommen! Schön, dich kennenzulernen.',
  it: 'Benvenuto! Piacere di conoscerti.',
  ru: 'Добро пожаловать! Рад познакомиться.',
}

/** Voix enregistrée pour la langue, si l'appareil l'a encore ; sinon `undefined` (la première voix de la langue sert alors). */
export function savedVoice<V extends { voiceURI: string }>(list: V[], saved: string | undefined): V | undefined {
  return saved ? list.find((v) => v.voiceURI === saved) : undefined
}
