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

/** Accents de l'anglais proposés dans le sélecteur de voix (région du code `en-XX` de la voix). */
export const EN_ACCENTS = [
  { id: 'US', flag: '🇺🇸' },
  { id: 'GB', flag: '🇬🇧' },
  { id: 'AU', flag: '🇦🇺' },
  { id: 'IN', flag: '🇮🇳' },
] as const
export type EnAccent = (typeof EN_ACCENTS)[number]['id']

/** Région d'une voix anglaise (`en_GB` ou `en-GB` donne `GB`), `undefined` si elle n'est pas proposée. */
export function accentOf(voice: { lang: string }): EnAccent | undefined {
  const region = voice.lang.replace('_', '-').split('-')[1]?.toUpperCase()
  return EN_ACCENTS.find((a) => a.id === region)?.id
}

/** Accents réellement présents parmi les voix de l'appareil, dans l'ordre d'affichage. */
export function accentsAvailable(list: { lang: string }[]): EnAccent[] {
  const found = new Set(list.map(accentOf))
  return EN_ACCENTS.map((a) => a.id).filter((id) => found.has(id))
}

const MALE_NAME = /\b(male|man)\b|#male/i
const FEMALE_NAME = /\b(female|woman)\b|#female/i
/** Nom lisible : « Voix 2 », avec « féminine » ou « masculine » quand l'appareil l'indique dans le nom. */
export function voiceKind(v: { name: string; voiceURI: string }): 'f' | 'm' | undefined {
  const text = `${v.name} ${v.voiceURI}`
  if (FEMALE_NAME.test(text)) return 'f'
  if (MALE_NAME.test(text)) return 'm'
  return undefined
}

/** Voix de l'accent voulu : la première, ou `undefined` si l'appareil n'en a pas. */
export function firstOfAccent<V extends { lang: string }>(list: V[], accent: string | undefined): V | undefined {
  return accent ? list.find((v) => accentOf(v) === accent) : undefined
}
