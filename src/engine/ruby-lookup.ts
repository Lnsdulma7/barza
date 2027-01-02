// Japonais et chinois : retrouve les furigana (japonais) ou le pinyin annoté (chinois) d'un texte affiché. Les écrans manipulent des chaînes simples (question, choix, phrase) :
// plutôt que de changer chacun, on garde ici une table « texte → texte annoté » remplie à la lecture des packs japonais ou chinois
// et du monde actif (voyage, quête, scènes, histoires). Le monde actif est unique : une seule table sert les deux langues
// (même format `食[た]べる` / `你[nǐ]好[hǎo]`, même découpage).
import type { Pack } from './content-types'
import { couperRuby, plainOf } from './ecritures-ja'

const table = new Map<string, string>()
const vus = new WeakSet<object>()

/** Retient les textes annotés des mots, expressions et exemples d'un pack japonais ou chinois (une seule fois par pack lu). */
export function registerRuby(packs: readonly { data: Pack }[]) {
  for (const p of packs) {
    if ((p.data.lang !== 'ja' && p.data.lang !== 'zh') || vus.has(p.data)) continue
    vus.add(p.data)
    for (const item of p.data.items as unknown as { text?: string; ruby?: string; examples?: { text: string; ruby?: string }[] }[]) {
      if (item.text && item.ruby) table.set(item.text, item.ruby)
      for (const e of item.examples ?? []) if (e.ruby) table.set(e.text, e.ruby)
    }
  }
}

/** Retient un texte annoté et rend le texte à afficher : `四[よ]円[えん]` → `四円`. */
export function annoter(ruby: string): string {
  const texte = plainOf(ruby)
  if (texte !== ruby) table.set(texte, ruby)
  return texte
}

/** Retient tous les textes annotés d'un fichier du monde japonais ou chinois : champs `ruby`, `titleRuby` et `optionsRuby`. */
export function annoterTout(x: unknown): void {
  if (Array.isArray(x)) x.forEach(annoterTout)
  else if (x && typeof x === 'object') {
    for (const [cle, v] of Object.entries(x)) {
      if (!cle.toLowerCase().endsWith('ruby')) annoterTout(v)
      else for (const r of [v].flat()) if (typeof r === 'string') annoter(r)
    }
  }
}

/** Texte annoté (`食[た]べる`) d'un texte affiché, ou `undefined` s'il n'en a pas. */
export function rubyFor(text: string): string | undefined {
  return table.get(text)
}

/** Les morceaux consécutifs d'une phrase, chacun avec ses lectures ; tels quels si la phrase n'est pas annotée. */
export function rubyParts(phrase: string, morceaux: readonly string[]): readonly string[] {
  const ruby = table.get(phrase)
  return ruby ? couperRuby(ruby, morceaux) : morceaux
}

/** Texte annoté en pinyin (`你[nǐ]好[hǎo]`) d'un texte chinois affiché, ou `undefined` s'il n'en a pas (même table que `rubyFor`). */
export function pinyinFor(text: string): string | undefined {
  return table.get(text)
}
