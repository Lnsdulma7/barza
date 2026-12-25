// Textes de l'interface (Storklang v2). Chaque texte a une clé (`accueil.titre`) ; le catalogue français
// (src/i18n/fr/) fait référence et fixe le type des clés. Les autres langues sont des catalogues partiels
// enregistrés avec `registerCatalog` : une clé absente retombe sur l'anglais, puis sur le français.
// Les textes de CONTENU (leçons, histoires, fêtes…) ne passent pas ici : ils sont dans content/ (voir `tx`).
import { CURRENCY_FIXED_PREFIXES, currencyName, getTargetLang, getUiLang, type LangCode } from '../engine/langs'
import { fr } from './fr'

/** Un texte, ou ses formes de pluriel (catégories de `Intl.PluralRules` : `one`, `few`, `many`, `other`…). */
export type Message = string | ({ other: string } & Partial<Record<Intl.LDMLPluralRule, string>>)

type Tree = { readonly [k: string]: Message | Tree }
type Leaf<T> = T extends string ? never : T extends { other: string } ? never : T
type Join<P extends string, K extends string> = P extends '' ? K : `${P}.${K}`
type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? Join<P, K>
    : T[K] extends { other: string }
      ? Join<P, K>
      : Paths<Leaf<T[K]>, Join<P, K>>
}[keyof T & string]

export type MessageKey = Paths<typeof fr>
export type Vars = Record<string, string | number>

const catalogs: Partial<Record<LangCode, Tree>> = { fr }

/** Ajoute (ou complète) le catalogue d'une langue. */
export function registerCatalog(lang: LangCode, tree: Tree) {
  catalogs[lang] = tree
}

function find(tree: Tree | undefined, key: string): Message | undefined {
  let cur: Message | Tree | undefined = tree
  for (const part of key.split('.')) {
    if (cur == null || typeof cur === 'string' || 'other' in cur) return undefined
    cur = (cur as Tree)[part]
  }
  return cur as Message | undefined
}

/** Remplace `{nom}` par la valeur ; une variable absente reste visible (`{nom}`) pour qu'on la repère. */
export function fill(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))
}

/**
 * Texte de l'interface dans la langue en cours. `vars.n` choisit la forme de pluriel d'un message à formes.
 * Ex. : `t('accueil.motsARevoir', { n: 3 })` → « 3 mots à revoir ».
 */
export function t(key: MessageKey, vars?: Vars, lang: LangCode = getUiLang()): string {
  for (const l of new Set<LangCode>([lang, 'en', 'fr'])) {
    const msg = find(catalogs[l], key)
    if (msg == null) continue
    if (typeof msg === 'string') return render(key, msg, vars, lang)
    const n = typeof vars?.n === 'number' ? vars.n : Number(vars?.n ?? 1)
    const form = new Intl.PluralRules(l).select(n)
    return render(key, msg[form] ?? msg.other, vars, lang)
  }
  return key
}

/** Monnaie, puis variables. `{cible}` (nom de la langue apprise dans la langue de l'interface : « roumain », « anglais ») est connu de tous les messages. */
function render(key: string, text: string, vars: Vars | undefined, lang: LangCode): string {
  const local = localizeCurrency(key, text, lang)
  if (!local.includes('{cible}')) return fill(local, vars)
  const cible = (find(catalogs[lang], `langues.${getTargetLang()}`) ?? find(fr, `langues.${getTargetLang()}`)) as string
  return fill(local, { cible, ...vars })
}

/**
 * « lei » devient la monnaie de la langue apprise (crowns en anglais), sauf dans le Marché et les leçons de roumain.
 * Appliqué au gabarit, avant le remplissage des variables : un mot inséré par une variable n'est jamais réécrit.
 */
function localizeCurrency(key: string, text: string, ui: LangCode): string {
  if (!/lei/i.test(text)) return text
  const name = currencyName(getTargetLang(), ui)
  if (name === 'lei' || CURRENCY_FIXED_PREFIXES.some((p) => key.startsWith(p))) return text
  return text.replace(/(?<!\{)\blei\b/g, name).replace(/\bLei\b/g, name[0].toUpperCase() + name.slice(1)).replace(/\bLEI\b/g, name.toUpperCase())
}

/** Clés d'un catalogue, pour les contrôles. */
export function keysOf(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([k, v]) =>
    typeof v === 'string' || 'other' in v ? [prefix + k] : keysOf(v as Tree, `${prefix}${k}.`))
}

/** Variables `{x}` d'un message (toutes ses formes), pour vérifier qu'une traduction les garde. */
export function varsOf(msg: Message): string[] {
  const texts = typeof msg === 'string' ? [msg] : Object.values(msg)
  return [...new Set(texts.flatMap((s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1])))].sort()
}

export { catalogs, find as findMessage }
