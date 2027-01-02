// Langues de Barza (décision du 2026-12-20) : codes ISO 639-1, mêmes codes pour la langue apprise,
// la langue de l'interface et les clés des textes du contenu (`{ "ro": "socru", "fr": "beau-père" }`).

export const LANGS = ['ro', 'en', 'fr', 'es', 'de', 'it', 'ru', 'pl', 'el', 'uk', 'sw', 'ja', 'zh', 'ko'] as const
export type LangCode = (typeof LANGS)[number]

/** Langues d'interface disponibles aujourd'hui, avec leur nom dans leur propre langue (jamais traduit). */
export const UI_LANGS: { code: LangCode; name: string }[] = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'ru', name: 'Русский' },
  { code: 'ro', name: 'Română' },
  { code: 'pl', name: 'Polski' },
]

/** Langues qu'on peut apprendre aujourd'hui (celles dont un pack existe), avec leur nom dans leur propre langue. */
export const LEARN_LANGS: { code: LangCode; name: string }[] = [
  { code: 'ro', name: 'Română' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'ru', name: 'Русский' },
  { code: 'pl', name: 'Polski' },
  { code: 'uk', name: 'Українська' },
  { code: 'el', name: 'Ελληνικά' },
  { code: 'sw', name: 'Kiswahili' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'zh', name: '中文' },
]

/** Nom de chaque langue dans sa propre langue (jamais traduit). */
export const LANG_NAMES: Record<LangCode, string> = { ro: 'Română', en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', it: 'Italiano', ru: 'Русский', pl: 'Polski', el: 'Ελληνικά', uk: 'Українська', sw: 'Kiswahili', ja: '日本語', zh: '中文', ko: '한국어' }

/**
 * Langue d'interface à proposer au premier lancement : la première langue du téléphone que l'app propose,
 * sinon l'anglais (la langue du téléphone n'existe pas en interface), sinon le français si rien n'est lisible.
 */
export function detectUiLang(preferred: readonly string[]): LangCode {
  const codes = UI_LANGS.map((l) => l.code)
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0]
    if (isLangCode(base) && codes.includes(base)) return base
  }
  return preferred.length ? 'en' : DEFAULT_UI_LANG
}

/** Langue apprise par défaut : celle de l'app avant le multilingue. */
export const DEFAULT_TARGET_LANG: LangCode = 'ro'
/** Langue de l'interface par défaut : celle de l'app avant le multilingue. */
export const DEFAULT_UI_LANG: LangCode = 'fr'

export function isLangCode(x: unknown): x is LangCode {
  return typeof x === 'string' && (LANGS as readonly string[]).includes(x)
}

/**
 * Texte d'explication en plusieurs langues (format de contenu 2) : `{ "fr": "beau-père", "en": "father-in-law" }`.
 * Une clé par langue de `sources` du pack ; les autres sont facultatives.
 */
export type Localized = Partial<Record<LangCode, string>>

/** Copie de la langue d'interface lisible tout de suite : les contenus chargés à l'import (scènes, histoires…) s'y règlent. */
const UI_MIRROR_KEY = 'storklang.uiLang'
export function bootUiLang(): LangCode {
  try {
    const v = globalThis.localStorage?.getItem(UI_MIRROR_KEY)
    return isLangCode(v) ? v : DEFAULT_UI_LANG
  } catch {
    return DEFAULT_UI_LANG
  }
}
/** Langue d'interface au démarrage de l'appli : celle des contenus traduits à l'import. */
export const BOOT_UI_LANG: LangCode = bootUiLang()

let currentUiLang: LangCode = BOOT_UI_LANG

/** Langue de l'interface en cours (lue dans les réglages au démarrage ; français tant que rien d'autre n'existe). */
export function setUiLang(lang: LangCode) {
  currentUiLang = lang
  try {
    globalThis.localStorage?.setItem(UI_MIRROR_KEY, lang)
  } catch {
    /* stockage indisponible : les contenus gardent leurs traductions françaises */
  }
}
export function getUiLang(): LangCode {
  return currentUiLang
}

/**
 * Copie de la langue apprise lisible tout de suite (localStorage) : les données du monde (voyage, quête) sont choisies
 * à l'import des modules, avant que la base ne soit lue. `loadTargetLang` recharge l'appli si les deux diffèrent.
 */
const TARGET_MIRROR_KEY = 'storklang.targetLang'
export function bootTargetLang(): LangCode {
  try {
    const v = globalThis.localStorage?.getItem(TARGET_MIRROR_KEY)
    return isLangCode(v) ? v : DEFAULT_TARGET_LANG
  } catch {
    return DEFAULT_TARGET_LANG
  }
}
/** Langue apprise au démarrage de l'appli : celle des données du monde chargées à l'import. */
export const BOOT_TARGET_LANG: LangCode = bootTargetLang()

let currentTargetLang: LangCode = BOOT_TARGET_LANG

/** Langue apprise en cours (lue dans les réglages au démarrage ; roumain tant qu'on n'en choisit pas une autre). */
export function setTargetLang(lang: LangCode) {
  currentTargetLang = lang
  try {
    globalThis.localStorage?.setItem(TARGET_MIRROR_KEY, lang)
  } catch {
    /* stockage indisponible : le monde reste celui du roumain */
  }
}
export function getTargetLang(): LangCode {
  return currentTargetLang
}

/**
 * Traduction affichée sous une réplique apprise : le français du contenu, sauf quand l'interface est dans la langue
 * apprise (anglais appris avec l'interface anglaise) : la glose n'aurait alors rien à traduire.
 */
export function gloss(line: { fr: string; en?: string } & Partial<Record<LangCode, string>>): string {
  if (currentUiLang === currentTargetLang) return ''
  if (currentUiLang === 'fr') return line.fr
  return (currentUiLang !== 'ro' && line[currentUiLang]) || line.en || line.fr
}

/** Ordre de secours d'un texte manquant : la langue demandée, puis l'anglais, puis le français, puis la première trouvée. */
export function fallbackOrder(lang: LangCode): LangCode[] {
  return [...new Set<LangCode>([lang, 'en', 'fr'])]
}

/**
 * Texte dans la langue de l'interface (ou `lang`), avec secours. Une chaîne simple (contenu encore au
 * format 1, ou note interne) est rendue telle quelle ; un texte absent donne une chaîne vide.
 */
export function tx(text: Localized | string | undefined | null, lang: LangCode = currentUiLang): string {
  if (text == null) return ''
  if (typeof text === 'string') return text
  for (const l of fallbackOrder(lang)) {
    const v = text[l]
    if (v) return v
  }
  return Object.values(text).find((v) => v) ?? ''
}

/** Toutes les versions d'un texte (une par langue), pour les contrôles qui doivent les parcourir toutes. */
export function allTexts(text: Localized | string | undefined | null): string[] {
  if (text == null) return []
  return typeof text === 'string' ? [text] : Object.values(text).filter((v): v is string => !!v)
}

/**
 * Monnaie du jeu selon la langue apprise (un monde par langue) : « lei » pour le roumain, « crowns » pour l'anglais, « doblones » pour l'espagnol, « Mark » pour l'allemand, « roubles » pour le russe, « lire » pour l'italien.
 * Le mot s'écrit dans la langue de l'interface (en français, « couronnes »). Les explications des nombres et les leçons de roumain
 * parlent de vrais lei : leurs textes ne changent jamais (voir CURRENCY_FIXED_PREFIXES).
 */
const CURRENCY: Partial<Record<LangCode, Partial<Record<LangCode, string>>>> = {
  en: { en: 'crowns', fr: 'couronnes', es: 'coronas', de: 'Kronen', it: 'corone', ru: 'короны', ro: 'coroane', pl: 'koron', uk: 'крон' },
  es: { en: 'doubloons', fr: 'doblones', es: 'doblones', de: 'Dublonen', it: 'dobloni', ru: 'дублоны', ro: 'dublone', pl: 'dublonów', uk: 'дублонів' },
  de: { en: 'marks', fr: 'marks', es: 'marcos', de: 'Mark', it: 'marchi', ru: 'марки', ro: 'mărci', pl: 'marek', uk: 'марок' },
  it: { en: 'lire', fr: 'lires', es: 'liras', de: 'Lire', it: 'lire', ru: 'лиры', ro: 'lire', pl: 'lirów', uk: 'лір' },
  fr: { en: 'francs', fr: 'francs', es: 'francos', de: 'Franken', it: 'franchi', ru: 'франки', ro: 'franci', pl: 'franków', uk: 'франків' },
  ru: { en: 'roubles', fr: 'roubles', es: 'rublos', de: 'Rubel', it: 'rubli', ru: 'рублей', ro: 'ruble', pl: 'rubli', uk: 'рублів' },
  pl: { en: 'zlotys', fr: 'zlotys', es: 'eslotis', de: 'Zloty', it: 'zloty', ru: 'злотых', ro: 'zloți', pl: 'złotych', el: 'ζλότι', uk: 'злотих' },
  uk: { en: 'hryvnias', fr: 'hryvnias', es: 'grivnas', de: 'Hrywnja', it: 'grivne', ru: 'гривны', ro: 'hrivne', pl: 'hrywien', uk: 'гривень' },
  sw: { en: 'shillings', fr: 'shillings', es: 'chelines', de: 'Schilling', it: 'scellini', ru: 'шиллинги', ro: 'șilingi', pl: 'szylingów', sw: 'shilingi' },
  el: { en: 'euros', fr: 'euros', es: 'euros', de: 'Euro', it: 'euro', ru: 'евро', ro: 'euro', pl: 'euro', el: 'ευρώ', uk: 'євро' },
}

/** Guillemets d'une citation écrite dans la langue `lang` : „ ” en roumain et allemand, « » en français, espagnol, italien et russe, “ ” en anglais. */
export function quoted(text: string, lang: LangCode = currentTargetLang): string {
  const q: Partial<Record<LangCode, [string, string]>> = { ro: ['„', '”'], de: ['„', '“'], fr: ['« ', ' »'], es: ['«', '»'], it: ['«', '»'], ru: ['«', '»'], pl: ['„', '”'], el: ['«', '»'], uk: ['«', '»'], sw: ['“', '”'], ja: ['「', '」'], ko: ['“', '”'] }
  const [open, close] = q[lang] ?? ['“', '”']
  return `${open}${text}${close}`
}

/** Textes qui restent en lei quelle que soit la langue apprise : les explications des nombres roumains, les leçons et le contenu du roumain. */
export const CURRENCY_FIXED_PREFIXES = [
  'marcheJeu.', 'tableauNombres.', 'minijeuMoteur.', 'apprendre.', 'lecon.', 'gramTheme.', 'coeurPages.',
]

/** Nom de la monnaie quand on apprend `target`, écrit en `ui` (« lei » si la langue apprise n'a pas sa propre monnaie). */
export function currencyName(target: LangCode, ui: LangCode): string {
  return CURRENCY[target]?.[ui] ?? CURRENCY[target]?.en ?? 'lei'
}

/** Lettres qu'un clavier de téléphone cache (barre de saisie des quiz) : une langue sans lettre spéciale n'a pas de barre. */
export const SPECIAL_LETTERS: Partial<Record<LangCode, readonly string[]>> = {
  ro: ['ă', 'â', 'î', 'ș', 'ț'],
  fr: ['é', 'è', 'ê', 'à', 'ç', 'ù', 'ô', 'œ'],
  es: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'],
  it: ['à', 'è', 'é', 'ì', 'ò', 'ù'],
  de: ['ä', 'ö', 'ü', 'ß'],
  pl: ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'],
  el: ['ά', 'έ', 'ή', 'ί', 'ό', 'ύ', 'ώ', 'ϊ', 'ϋ'],
  uk: ['ї', 'є', 'і', 'ґ'],
  sw: [],
}
