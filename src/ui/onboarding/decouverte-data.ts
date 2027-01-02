// Pack « Salutations » A1 de la langue apprise, chargé à la demande (un fichier par langue, comme le test de niveau).
import { getUiLang, type LangCode } from '../../engine/langs'
import { romajiPhrase } from '../../engine/ecritures-ja'
import { romanize } from '../../engine/ecritures-ko'
import { parsePinyin } from '../../engine/ecritures-zh'
import { fichierSalutations, preparerDecouverte, type Decouverte, type MotPack } from '../../engine/decouverte'

const PACKS = import.meta.glob<{ items: MotPack[] }>('../../../content/packs/*salut*.json', { import: 'default' })

/** Les trois mots et leurs trois questions, ou `null` (pas de pack, ou trop peu de mots distincts) : le parcours passe alors à la suite. */
export async function decouverteOf(lang: LangCode): Promise<Decouverte | null> {
  const f = fichierSalutations(lang, Object.keys(PACKS))
  if (!f) return null
  return preparerDecouverte((await PACKS[f]()).items, getUiLang())
}

/** Lecture sous le mot : romaji (japonais), romanisation (coréen), pinyin (chinois) ; rien pour les autres langues. */
export function lecture(text: string, ruby: string | undefined, lang: LangCode): string {
  if (lang === 'ja') return romajiPhrase(ruby ?? text)
  if (lang === 'ko') return romanize(text)
  if (lang === 'zh' && ruby) return parsePinyin(ruby).filter((s) => s.reading).map((s) => s.reading).join(' ')
  return ''
}
