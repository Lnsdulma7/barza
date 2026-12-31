// Japonais : retrouve les furigana d'un texte affiché. Les écrans manipulent des chaînes simples (question, choix, phrase) :
// plutôt que de changer chacun, on garde ici une table « texte → texte annoté » remplie à la lecture des packs japonais.
import type { Pack } from './content-types'

const table = new Map<string, string>()
const vus = new WeakSet<object>()

/** Retient les textes annotés des mots, expressions et exemples d'un pack japonais (une seule fois par pack lu). */
export function registerRuby(packs: readonly { data: Pack }[]) {
  for (const p of packs) {
    if (p.data.lang !== 'ja' || vus.has(p.data)) continue
    vus.add(p.data)
    for (const item of p.data.items as unknown as { text?: string; ruby?: string; examples?: { text: string; ruby?: string }[] }[]) {
      if (item.text && item.ruby) table.set(item.text, item.ruby)
      for (const e of item.examples ?? []) if (e.ruby) table.set(e.text, e.ruby)
    }
  }
}

/** Texte annoté (`食[た]べる`) d'un texte affiché, ou `undefined` s'il n'en a pas. */
export function rubyFor(text: string): string | undefined {
  return table.get(text)
}
