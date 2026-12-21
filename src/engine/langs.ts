// Langues de Storklang (décision du 2026-12-20) : codes ISO 639-1, mêmes codes pour la langue apprise,
// la langue de l'interface et les clés des textes du contenu (`{ "ro": "socru", "fr": "beau-père" }`).

export const LANGS = ['ro', 'en', 'fr', 'es', 'de', 'it', 'ru'] as const
export type LangCode = (typeof LANGS)[number]

/** Langue apprise par défaut : celle de Barza avant Storklang. */
export const DEFAULT_TARGET_LANG: LangCode = 'ro'
/** Langue de l'interface par défaut : celle de Barza avant Storklang. */
export const DEFAULT_UI_LANG: LangCode = 'fr'

export function isLangCode(x: unknown): x is LangCode {
  return typeof x === 'string' && (LANGS as readonly string[]).includes(x)
}
