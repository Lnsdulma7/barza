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
  pl: 'Witaj! Miło cię poznać.',
  el: 'Καλώς ήρθες! Χαίρομαι που σε γνωρίζω.',
  sw: 'Karibu! Nimefurahi kukutana nawe.',
  ja: 'ようこそ！お会いできて嬉しいです。',
  zh: '欢迎！很高兴认识你。',
  ko: '환영합니다! 만나서 반갑습니다.',
  uk: 'Ласкаво просимо! Приємно познайомитися.',
}

/** Voix enregistrée pour la langue, si l'appareil l'a encore ; sinon `undefined` (la première voix de la langue sert alors). */
export function savedVoice<V extends { voiceURI: string }>(list: V[], saved: string | undefined): V | undefined {
  return saved ? list.find((v) => v.voiceURI === saved) : undefined
}

/** Régions proposées comme « accents » pour chaque langue apprise (code région du `lang` de la voix, ex. `en-GB`). */
export const ACCENTS: Partial<Record<LangCode, string[]>> = {
  en: ['US', 'GB', 'AU', 'IN'],
  es: ['ES', 'MX', 'AR', 'US'],
  fr: ['FR', 'CA', 'BE', 'CH'],
  de: ['DE', 'AT', 'CH'],
  it: ['IT', 'CH'],
  ro: ['RO', 'MD'],
}

/** Région d'une voix si elle fait partie des accents proposés pour la langue (`en_GB` ou `en-GB` donne `GB`). */
export function accentOf(voice: { lang: string }, lang: LangCode): string | undefined {
  const region = voice.lang.replace('_', '-').split('-')[1]?.toUpperCase()
  return region && ACCENTS[lang]?.includes(region) ? region : undefined
}

/** Accents réellement présents parmi les voix de l'appareil, dans l'ordre d'affichage. Moins de deux : rien à choisir. */
export function accentsAvailable(list: { lang: string }[], lang: LangCode): string[] {
  const found = new Set(list.map((v) => accentOf(v, lang)))
  const dispo = (ACCENTS[lang] ?? []).filter((r) => found.has(r))
  return dispo.length > 1 ? dispo : []
}

/** Drapeau d'une région (deux lettres indicatrices régionales). */
export const flagOf = (region: string) => String.fromCodePoint(...[...region].map((c) => 0x1f1a5 + c.charCodeAt(0)))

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
export function firstOfAccent<V extends { lang: string }>(list: V[], accent: string | undefined, lang: LangCode): V | undefined {
  return accent ? list.find((v) => accentOf(v, lang) === accent) : undefined
}
