// Conversion d'un pack du format 1 au format 2 (Storklang v1). Logique pure, partagée par le script
// de conversion des fichiers (scripts/convert-content-v2.ts) et par l'import d'une sauvegarde ou d'un
// pack ancien. Idempotent : un pack déjà au format 2 est rendu tel quel. Les textes sont recopiés SANS
// modification ; seule leur place change (voir content/schema/pack-2.schema.json).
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

/** Pack au format 1 ou 2 (JSON brut) → format 2. */
export function convertPack(pack: Json): Json {
  if (pack.formatVersion === 2) return pack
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

