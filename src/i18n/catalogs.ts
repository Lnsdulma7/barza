// Catalogues des langues d'interface autres que le français (qui est la référence, voir ./fr).
// Le français et l'anglais sont dans le paquet principal ; les autres langues sont des fichiers `messages.json`
// (une entrée par clé du catalogue, `groupe.sous.clé` → texte ou formes de pluriel) chargés à la demande :
// seule la langue choisie est téléchargée.
import { registerCatalog, type Message } from './index'
import { en } from './en'
import type { LangCode } from '../engine/langs'

let done = false
export function registerAllCatalogs() {
  if (done) return
  done = true
  registerCatalog('en', en)
}

type Flat = Record<string, Message>
type Tree = { [k: string]: Message | Tree }

const LOADERS: Partial<Record<LangCode, () => Promise<{ default: Flat }>>> = {
  es: () => import('./es/messages.json'),
  de: () => import('./de/messages.json'),
  it: () => import('./it/messages.json'),
  ru: () => import('./ru/messages.json'),
  ro: () => import('./ro/messages.json'),
  pl: () => import('./pl/messages.json'),
}

/** Reconstruit l'arbre `a: { b: { c: 'texte' } }` d'après les clés `a.b.c`. */
export function unflatten(flat: Flat): Tree {
  const root: Tree = {}
  for (const [key, msg] of Object.entries(flat)) {
    const parts = key.split('.')
    let cur = root
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {}) as Tree
    cur[parts[parts.length - 1]] = msg
  }
  return root
}

/** Charge et enregistre le catalogue d'une langue d'interface (sans effet pour le français et l'anglais). */
export async function loadCatalog(lang: LangCode): Promise<void> {
  registerAllCatalogs()
  const load = LOADERS[lang]
  if (!load) return
  registerCatalog(lang, unflatten((await load()).default))
}
