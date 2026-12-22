// Conversion d'un pack vers le format 3 (Storklang v1 puis v9). Logique pure, partagée par le script
// de conversion des fichiers (scripts/convert-content-v2.ts) et par l'import d'une sauvegarde ou d'un
// pack ancien. Idempotent : un pack déjà au format 3 est rendu tel quel. Les textes sont recopiés SANS
// modification ; seule leur place change. Format 1 → 2 : textes d'explication par langue
// (content/schema/pack-2.schema.json). Format 2 → 3 : le texte de la langue apprise d'un mot, d'une
// expression ou d'un exemple s'appelle `text` et non plus `ro` (content/schema/pack-3.schema.json).
import type { LangCode, Localized } from './langs.ts'

type Json = Record<string, any> // contenu JSON brut, avant et après conversion

const LANG: LangCode = 'ro'
const SOURCES: LangCode[] = ['fr']
const SRC: LangCode = 'fr'

const loc = (v: unknown): Localized | undefined => (typeof v === 'string' ? { [SRC]: v } : (v as Localized | undefined))
/** Remplace chaque champ listé par sa version par langue, en gardant l'ordre des clés. */
function localize(o: Json, keys: string[]) {
  for (const k of keys) if (k in o) o[k] = loc(o[k])
}

/** Pack au format 1, 2 ou 3 (JSON brut) → format 3. */
export function convertPack(pack: Json): Json {
  if (!Array.isArray(pack?.items)) return pack // pack malformé : rendu tel quel, le contrôle du contenu le signalera
  if (pack.formatVersion === 2) return toFormat3(pack)
  if (pack.formatVersion === undefined || pack.formatVersion === 1) return toFormat3(toFormat2(pack))
  return pack // format 3 ou plus récent (sauvegarde d'une version plus récente) : jamais réécrit
}

/** Format 2 → 3 : `ro` devient `text` (mot, expression, exemple de mot ou de leçon, variante). */
function toFormat3(pack: Json): Json {
  const out: Json = {}
  for (const [k, v] of Object.entries(pack)) {
    if (k === '$schema') out[k] = '../schema/pack-3.schema.json'
    else if (k === 'formatVersion') out[k] = 3
    else out[k] = v
  }
  out.items = (pack.items as Json[]).map((item) => {
    const it = item.type === 'vocab' || item.type === 'phrase' ? renameKey(item, 'ro', 'text') : { ...item }
    if (it.alt) it.alt = (it.alt as Json[]).map((a) => renameKey(a, 'ro', 'text'))
    if (it.examples) it.examples = (it.examples as Json[]).map((e) => renameKey(e, 'ro', 'text'))
    return it
  })
  return out
}

/** Copie d'un objet où une clé change de nom, à la même place. */
function renameKey(o: Json, from: string, to: string): Json {
  const out: Json = {}
  for (const [k, v] of Object.entries(o)) out[k === from ? to : k] = v
  return out
}

/** Format 1 → 2. */
function toFormat2(pack: Json): Json {
  const out: Json = { $schema: '../schema/pack-2.schema.json', formatVersion: 2, lang: LANG, sources: SOURCES }
  for (const [k, v] of Object.entries(pack)) if (k !== '$schema' && k !== 'formatVersion') out[k] = v
  out.pack = { ...pack.pack }
  localize(out.pack, ['title'])
  out.items = pack.items.map(convertItem)
  return out
}

function convertItem(src: Json): Json {
  const it: Json = {}
  for (const [k, v] of Object.entries(src)) {
    if (k === 'md') it.region = { code: 'md', note: loc((v as Json).note) }
    else it[k] = structuredClone(v)
  }
  localize(it, ['literal', 'instruction', 'explain', 'idea', 'pitfall'])
  if (it.type === 'lesson' || it.type === 'culture' || it.type === 'story' || it.type === 'roleplay') localize(it, ['title', 'body'])
  if (it.alt) for (const a of it.alt as Json[]) localize(a, ['note'])
  if (it.scene) localize(it.scene, ['where', 'note'])
  if (it.steps)
    for (const s of it.steps as Json[]) {
      localize(s, ['title', 'body'])
      if (s.check) localize(s.check, ['q', 'a'])
    }
  if (it.nodes) for (const n of Object.values(it.nodes) as Json[]) for (const c of n.choices as Json[]) localize(c, ['remark'])
  return it
}

