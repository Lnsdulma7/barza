// Contrôles du contenu (bloquants au build). Voir le doc de schéma, section « Contrôles automatiques ».
import Ajv from 'ajv'
import schema from '../content/schema/pack-3.schema.json' with { type: 'json' }
import { ID_PREFIX, type ContentItem, type Pack } from '../src/engine/content-types.ts'
import { LANGS, type LangCode } from '../src/engine/langs.ts'
import { hasKanji, parseRuby, plainOf } from '../src/engine/ecritures-ja.ts'
import { hasHanzi, parsePinyin, plainHanzi, stripTone } from '../src/engine/ecritures-zh.ts'

export interface Problem {
  pack: string
  item?: string
  message: string
}

const ajv = new Ajv({ allErrors: true, strict: false })
const validateSchema = ajv.compile(schema)

/** Règles propres à chaque langue (voir le doc « Barza v1 », règle 10). Chaque règle vise les textes écrits dans cette langue. */
interface LangRule { name: string; bad: RegExp; why: string }
const LANG_RULES: Partial<Record<LangCode, LangRule[]>> = {
  ro: [{ name: 'cédille', bad: /[şţŞŢ]/u, why: 'cédille interdite (ş ţ) : utiliser ș ț (virgule)' }],
  ru: [{ name: 'latin', bad: /[A-Za-z]/, why: 'lettre latine dans un texte russe (cyrillique seul)' }],
  pl: [{ name: 'cyrillique', bad: /\p{Script=Cyrillic}/u, why: 'lettre cyrillique dans un texte polonais (alphabet latin seul)' }],
  el: [{ name: 'latin', bad: /[A-Za-z]/, why: 'lettre latine dans un texte grec (alphabet grec seul)' }],
  sw: [{ name: 'cyrillique', bad: /\p{Script=Cyrillic}|\p{Script=Greek}/u, why: 'lettre cyrillique ou grecque dans un texte swahili (alphabet latin seul)' }, { name: 'accent', bad: /[áàâãäéèêëíìîïóòôõöúùûüñç]/iu, why: 'lettre accentuée dans un texte swahili : l’orthographe courante n’emploie aucun accent' }],
  uk: [{ name: 'lettre russe', bad: /[ыэъёЫЭЪЁ]/u, why: 'lettre russe (ы э ъ ё) dans un texte ukrainien : utiliser і ї є ґ' }, { name: 'latin', bad: /[A-Za-z]/, why: 'lettre latine dans un texte ukrainien (cyrillique seul)' }],
  ja: [{ name: 'latin', bad: /[A-Za-z]/, why: 'lettre latine dans un texte japonais (kana et kanji seuls ; le romaji se calcule)' }, { name: 'ruby', bad: /\[[^\]]*[A-Za-z\p{Script=Han}][^\]]*\]/u, why: 'annotation [lecture] qui n’est pas en kana' }, { name: 'ponctuation', bad: /[.,!?]/, why: 'ponctuation latine dans un texte japonais : utiliser 。、！？' }],
  zh: [{ name: 'latin', bad: /[A-Za-z]/, why: 'lettre latine dans un texte chinois (caractères seuls ; le pinyin se range dans « ruby »)' }, { name: 'ponctuation', bad: /[.,!?;:]/, why: 'ponctuation latine dans un texte chinois : utiliser ，。！？；：' }],
  ko: [{ name: 'latin', bad: /[A-Za-z]/, why: 'lettre latine dans un texte coréen (hangeul seul ; la romanisation se calcule)' }, { name: 'jamo isolé', bad: /[\u3131-\u318e]/, why: 'jamo isolé (ㄱ, ㅏ…) dans un texte coréen : écrire des syllabes complètes' }, { name: 'ponctuation', bad: /[。、！？]/, why: 'ponctuation japonaise dans un texte coréen : utiliser . , ! ?' }],
  es: [], de: [], it: [], en: [], fr: [],
}
/** Règle commune à toutes les langues : jamais de cédille roumaine, où que ce soit (ancien contrôle conservé). */
const CEDILLA = /[şţŞŢ]/u

/** Toutes les chaînes d'un objet, avec leur chemin. */
function* strings(value: unknown, path = ''): Generator<[string, string]> {
  if (typeof value === 'string') yield [path, value]
  else if (Array.isArray(value)) for (let i = 0; i < value.length; i++) yield* strings(value[i], `${path}[${i}]`)
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) yield* strings(v, path ? `${path}.${k}` : k)
}

/** IDs cités par un élément (renvois à vérifier). */
function references(item: ContentItem): string[] {
  const refs = [...(item.see ?? [])]
  if (item.type === 'lesson') {
    refs.push(...item.exercises, ...(item.before ?? []))
    if (item.boss) refs.push(item.boss)
  }
  if (item.type === 'culture') refs.push(...(item.vocab ?? []))
  if (item.type === 'story')
    for (const s of item.sentences) for (const t of s.tokens ?? []) if (t.ref) refs.push(t.ref)
  return refs
}

function checkRoleplay(item: Extract<ContentItem, { type: 'roleplay' }>): string[] {
  const out: string[] = []
  const ids = Object.keys(item.nodes)
  if (!item.nodes[item.start]) return [`nœud de départ « ${item.start} » absent`]
  for (const [id, node] of Object.entries(item.nodes))
    for (const c of node.choices)
      if (c.next !== null && !item.nodes[c.next]) out.push(`le nœud « ${id} » mène à « ${c.next} », absent`)
  // Atteignabilité depuis le départ.
  const seen = new Set<string>()
  const stack = [item.start]
  while (stack.length) {
    const id = stack.pop()!
    if (seen.has(id) || !item.nodes[id]) continue
    seen.add(id)
    for (const c of item.nodes[id].choices) if (c.next) stack.push(c.next)
  }
  for (const id of ids) if (!seen.has(id)) out.push(`nœud « ${id} » inatteignable`)
  // Chaque nœud doit pouvoir mener à une fin (choix null ou nœud sans choix).
  const canEnd = new Map<string, boolean>()
  const ends = (id: string, path: Set<string>): boolean => {
    if (canEnd.has(id)) return canEnd.get(id)!
    if (path.has(id)) return false
    const node = item.nodes[id]
    if (!node) return false
    path.add(id)
    const r = node.choices.length === 0 || node.choices.some((c) => c.next === null || ends(c.next, path))
    path.delete(id)
    canEnd.set(id, r)
    return r
  }
  for (const id of ids) if (seen.has(id) && !ends(id, new Set())) out.push(`depuis « ${id} », aucun chemin ne mène à une fin`)
  return out
}

/** Chemin → code de langue, pour les clés `ro`, `fr`… d'un objet de texte (`{ ro, fr }`) ou d'un `Localized`. */
function* langTexts(value: unknown, path = ''): Generator<[string, LangCode, string]> {
  if (Array.isArray(value)) for (let i = 0; i < value.length; i++) yield* langTexts(value[i], `${path}[${i}]`)
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      if ((LANGS as readonly string[]).includes(k) && typeof v === 'string') yield [path ? `${path}.${k}` : k, k as LangCode, v]
      else yield* langTexts(v, path ? `${path}.${k}` : k)
    }
}

/** Champs d'explication à traduire (un objet par langue, voir content-types.ts), avec leur chemin. */
const LOCALIZED_KEYS = new Set(['title', 'body', 'idea', 'pitfall', 'literal', 'instruction', 'explain', 'where', 'note', 'remark', 'q', 'a'])
function* localizedFields(value: unknown, path: string): Generator<[string, Record<string, unknown>]> {
  if (Array.isArray(value)) for (let i = 0; i < value.length; i++) yield* localizedFields(value[i], `${path}[${i}]`)
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) {
      if (!LOCALIZED_KEYS.has(k) || k === 'note' && path.endsWith('review')) { yield* localizedFields(v, `${path}.${k}`); continue }
      if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every((x) => (LANGS as readonly string[]).includes(x))) yield [`${path}.${k}`, v as Record<string, unknown>]
    }
}

/**
 * Contrôles par langue d'un pack : `lang` fait partie de `sources` seulement s'il y a lieu, les textes d'explication
 * existent dans chaque langue de `sources`, la langue apprise est présente sur chaque mot, et les règles de chaque
 * langue (diacritiques…) s'appliquent aux textes écrits dans cette langue.
 */
export function checkLanguages(pack: Pack): string[] {
  const out: string[] = []
  if (pack.sources.includes(pack.lang)) out.push(`« sources » ne doit pas contenir la langue apprise (${pack.lang})`)
  // Un champ localisé doit être un objet par langue (jamais une chaîne), avec une version dans chaque langue de `sources`.
  const missing = (label: string, v: Record<string, unknown>) => {
    for (const l of pack.sources) if (!v[l]) out.push(`${label} : traduction « ${l} » manquante`)
  }
  missing('titre du pack', pack.pack.title as Record<string, unknown>)
  for (const item of pack.items) {
    if ((item.type === 'vocab' || item.type === 'phrase') && typeof item.text !== 'string')
      out.push(`${item.id} : champ « text » (mot dans la langue apprise) manquant`)
    for (const [path, v] of localizedFields(item, item.id)) missing(path, v)
  }
  const rules = (lang: LangCode, path: string, text: string) => {
    for (const r of LANG_RULES[lang] ?? [])
      if (r.bad.test(text)) out.push(`${path} : ${r.why} (« ${text.slice(0, 40)} »)`)
  }
  // Les gloses russes d'un pack roumain citent des mots roumains en lettres latines : la règle « cyrillique seul » ne vise
  // que les textes d'un pack dont la langue apprise est le russe. Les autres règles (cédille…) valent partout.
  for (const [path, lang, text] of langTexts(pack.items)) {
    if ((lang === 'ru' || lang === 'pl' || lang === 'el' || lang === 'uk' || lang === 'sw') && pack.lang !== lang) continue
    rules(lang, path, text)
  }
  // Dans un mot, une expression ou un exemple, la langue apprise du pack s'écrit sous la clé `text`.
  for (const item of pack.items) {
    if (item.type === 'lesson') for (const [i, e] of (item.examples ?? []).entries()) rules(pack.lang, `${item.id}.examples[${i}].text`, e.text)
    if (item.type !== 'vocab' && item.type !== 'phrase') continue
    rules(pack.lang, `${item.id}.text`, item.text)
    if (pack.lang === 'ja') out.push(...checkRubyJa(item))
    if (pack.lang === 'zh') out.push(...checkPinyinZh(item))
    for (const [i, a] of (item.alt ?? []).entries()) rules(pack.lang, `${item.id}.alt[${i}].text`, a.text)
    for (const [i, e] of item.examples.entries()) rules(pack.lang, `${item.id}.examples[${i}].text`, e.text)
  }
  return out
}

/** Japonais : `ruby` redonne le texte, et tout kanji du texte a sa lecture (furigana). */
export function checkRubyJa(item: { id: string; text: string; ruby?: string; examples?: { text: string; ruby?: string }[] }): string[] {
  const out: string[] = []
  const one = (path: string, text: string, ruby: string | undefined) => {
    if (hasKanji(text) && !ruby) out.push(`${path} : kanji sans lecture (champ « ruby » manquant)`)
    if (ruby && plainOf(ruby) !== text) out.push(`${path} : « ruby » (${plainOf(ruby)}) ne redonne pas le texte (${text})`)
    if (ruby && parseRuby(ruby).some((g) => !g.reading && hasKanji(g.base))) out.push(`${path} : kanji non annoté dans « ruby »`)
  }
  one(`${item.id}.text`, item.text, item.ruby)
  for (const [i, e] of (item.examples ?? []).entries()) one(`${item.id}.examples[${i}].text`, e.text, e.ruby)
  return out
}

/**
 * Monde japonais (voyage, quête, scènes, histoires) : mêmes règles que les packs pour chaque texte appris (`text`, titre, mot touchable,
 * question et ses options). Les [crochets] des mots du jour sont retirés avant la comparaison avec `ruby`.
 */
export function checkMondeJa(contenu: unknown, nom: string): string[] {
  const out: string[] = []
  const un = (chemin: string, brut: unknown, ruby: unknown) => {
    const text = String(brut).replace(/\[([^\]]+)\]/g, '$1')
    for (const r of LANG_RULES.ja ?? []) if (r.bad.test(text)) out.push(`${chemin} : ${r.why} (« ${text.slice(0, 40)} »)`)
    out.push(...checkRubyJa({ id: chemin, text, ruby: ruby as string | undefined }))
  }
  const visite = (v: unknown, chemin: string) => {
    if (!v || typeof v !== 'object') return
    const o = v as Record<string, unknown>
    if (typeof o.text === 'string') un(chemin, o.text, o.ruby)
    if (Array.isArray(o.lines) && typeof o.title === 'string' || Array.isArray(o.blocks)) un(`${chemin}.title`, o.title, o.titleRuby)
    if (typeof o.q === 'string') {
      un(`${chemin}.q`, o.q, o.ruby)
      for (const [i, x] of (o.options as string[]).entries()) un(`${chemin}.options[${i}]`, x, (o.optionsRuby as string[] | undefined)?.[i])
    }
    if (o.words && !Array.isArray(o.words)) for (const [mot, w] of Object.entries(o.words)) un(`${chemin}.words`, mot, (w as { ruby?: string }).ruby)
    for (const [k, x] of Object.entries(o)) visite(x, `${chemin}.${k}`)
  }
  visite(contenu, nom)
  return out
}

/** Syllabes du pinyin (sans ton) : initiale facultative + finale. `r` seul = suffixe -r (儿). */
const SYLLABE_PINYIN = /^(?:r|(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?(?:a|o|e|ai|ei|ao|ou|an|en|ang|eng|ong|er|i|ia|ie|iao|iu|ian|in|iang|ing|iong|u|ua|uo|uai|ui|uan|un|uang|ü|ue|üe|üan|ün))$/

/** Chinois : `ruby` (pinyin annoté `你[nǐ]好[hǎo]`) redonne le texte, chaque caractère a une syllabe valide avec au plus un ton. */
export function checkPinyinZh(item: { id: string; text: string; ruby?: string; examples?: { text: string; ruby?: string }[] }): string[] {
  const out: string[] = []
  const one = (path: string, text: string, ruby: string | undefined) => {
    if (hasHanzi(text) && !ruby) { out.push(`${path} : caractères sans pinyin (champ « ruby » manquant)`); return }
    if (!ruby) return
    if (plainHanzi(ruby) !== text) out.push(`${path} : « ruby » (${plainHanzi(ruby)}) ne redonne pas le texte (${text})`)
    for (const g of parsePinyin(ruby)) {
      if (!g.reading) { if (hasHanzi(g.base)) out.push(`${path} : caractère non annoté dans « ruby » (${g.base})`); continue }
      const marks = [...g.reading.normalize('NFC')].filter((c) => stripTone(c) !== c).length
      if (marks > 1 || /[0-9A-Z]/.test(g.reading) || !SYLLABE_PINYIN.test(stripTone(g.reading))) out.push(`${path} : syllabe de pinyin invalide « ${g.reading} » pour ${g.base}`)
    }
  }
  one(`${item.id}.text`, item.text, item.ruby)
  for (const [i, e] of (item.examples ?? []).entries()) one(`${item.id}.examples[${i}].text`, e.text, e.ruby)
  return out
}

/** Cohérence d'un exercice rédigé (voir ExerciseItem dans content-types.ts). */
export function checkExercise(item: Extract<ContentItem, { type: 'exercise' }>): string[] {
  const out: string[] = []
  const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/[.,!?;:«»"]/g, '').trim()
  const first = item.accept['1'] ?? []
  if (item.kind === 'cloze') {
    const holes = item.prompt.match(/\{\{.+?\}\}/g) ?? []
    if (holes.length !== 1) out.push(`phrase à trous : ${holes.length} trou(s) au lieu de 1`)
    if (!first.length) out.push('phrase à trous : accept["1"] manquant')
    else if (holes[0] && norm(holes[0].slice(2, -2)) !== norm(first[0])) out.push('phrase à trous : le trou et accept["1"][0] diffèrent')
  }
  if (item.kind === 'choice' && !item.options) out.push('choix : options manquantes')
  if (item.options) {
    const good = item.options.filter((o) => first.some((a) => norm(a) === norm(o)))
    if (good.length !== 1) out.push(`options : ${good.length} bonne(s) réponse(s) au lieu de 1`)
    if (new Set(item.options.map(norm)).size !== item.options.length) out.push('options en double')
  }
  if (item.kind === 'error-spot') {
    const words = item.prompt.split(/\s+/).map(norm)
    const faux = item.accept.faux ?? []
    if (!faux.length || !(item.accept.correct ?? []).length) out.push('repérage d\'erreur : accept.faux et accept.correct sont requis')
    for (const f of faux) if (!words.includes(norm(f))) out.push(`repérage d'erreur : « ${f} » absent de la phrase`)
  }
  if (item.kind === 'order' && first.length && norm(first[0]) !== norm(item.prompt)) out.push('ordre : accept["1"][0] doit être la phrase du prompt')
  if (['transform', 'order'].includes(item.kind) && !first.length) out.push('accept["1"] manquant')
  return out
}

/**
 * Vérifie un ensemble de packs.
 * `previousIds` : IDs publiés dans les versions précédentes (aucun ne doit disparaître).
 */
export function checkPacks(packs: Pack[], previousIds: Iterable<string> = []): Problem[] {
  const problems: Problem[] = []
  const allIds = new Map<string, string>()
  const packIds = new Set<string>()

  for (const pack of packs) {
    const pid = pack?.pack?.id ?? '(sans id)'
    if (!validateSchema(pack)) {
      for (const e of validateSchema.errors ?? [])
        problems.push({ pack: pid, message: `schéma : ${e.instancePath || '/'} ${e.message}` })
      continue
    }
    if (packIds.has(pid)) problems.push({ pack: pid, message: 'pack en double' })
    // Les packs roumains gardent leurs IDs d'avant Barza ; ceux des autres langues sont préfixés (`en.core.a1.salutations`).
    if (pack.lang !== 'ro' && !pid.startsWith(`${pack.lang}.`)) problems.push({ pack: pid, message: `l'ID d'un pack en « ${pack.lang} » doit commencer par « ${pack.lang}. »` })
    packIds.add(pid)

    for (const [path, s] of strings(pack)) {
      if (CEDILLA.test(s)) problems.push({ pack: pid, message: `cédille interdite (ş ţ) dans ${path} : « ${s} »` })
      if (s !== s.normalize('NFC')) problems.push({ pack: pid, message: `texte non normalisé NFC dans ${path}` })
    }
    for (const m of checkLanguages(pack)) problems.push({ pack: pid, message: m })

    for (const item of pack.items) {
      const prefix = ID_PREFIX[item.type]
      if (!item.id.startsWith(prefix))
        problems.push({ pack: pid, item: item.id, message: `l'ID d'un élément « ${item.type} » doit commencer par « ${prefix} »` })
      if (pack.lang !== 'ro' && !item.id.startsWith(`${prefix}${pack.lang}.`))
        problems.push({ pack: pid, item: item.id, message: `l'ID d'un élément d'un pack en « ${pack.lang} » doit commencer par « ${prefix}${pack.lang}. »` })
      if (allIds.has(item.id))
        problems.push({ pack: pid, item: item.id, message: `ID déjà utilisé dans le pack ${allIds.get(item.id)}` })
      allIds.set(item.id, pid)
      if (item.type === 'roleplay')
        for (const m of checkRoleplay(item)) problems.push({ pack: pid, item: item.id, message: m })
      if (item.type === 'exercise')
        for (const m of checkExercise(item)) problems.push({ pack: pid, item: item.id, message: m })
    }
  }

  for (const pack of packs) {
    if (!pack?.items) continue
    const pid = pack.pack.id
    for (const req of pack.pack.requires ?? [])
      if (!packIds.has(req)) problems.push({ pack: pid, message: `pack requis absent : ${req}` })
    for (const item of pack.items)
      for (const ref of references(item))
        if (!allIds.has(ref)) problems.push({ pack: pid, item: item.id, message: `renvoi vers un ID inexistant : ${ref}` })
  }

  for (const id of previousIds)
    if (!allIds.has(id))
      problems.push({ pack: '(historique)', item: id, message: 'ID publié puis supprimé : le passer en "deprecated": true au lieu de le retirer' })

  return problems
}

/**
 * Monde coréen (voyage, quête, scènes, histoires) : mêmes règles que les packs pour chaque texte appris (`text`, titre, mot touchable,
 * question et ses options) ; pas de lecture annotée (`ruby`) en coréen. Les [crochets] des mots du jour sont retirés avant le contrôle.
 */
export function checkMondeKo(contenu: unknown, nom: string): string[] {
  const out: string[] = []
  const un = (chemin: string, brut: unknown) => {
    const text = String(brut).replace(/\[([^\]]+)\]/g, '$1')
    for (const r of LANG_RULES.ko ?? []) if (r.bad.test(text)) out.push(`${chemin} : ${r.why} (« ${text.slice(0, 40)} »)`)
  }
  const visite = (v: unknown, chemin: string) => {
    if (!v || typeof v !== 'object') return
    const o = v as Record<string, unknown>
    if ('ruby' in o || 'titleRuby' in o) out.push(`${chemin} : pas de ruby en coréen`)
    if (typeof o.text === 'string') un(chemin, o.text)
    if ((Array.isArray(o.lines) || Array.isArray(o.blocks)) && typeof o.title === 'string') un(`${chemin}.title`, o.title)
    if (typeof o.q === 'string') {
      un(`${chemin}.q`, o.q)
      for (const [i, x] of (o.options as string[]).entries()) un(`${chemin}.options[${i}]`, x)
    }
    if (o.words && !Array.isArray(o.words)) for (const mot of Object.keys(o.words)) un(`${chemin}.words`, mot)
    for (const [k, x] of Object.entries(o)) visite(x, `${chemin}.${k}`)
  }
  visite(contenu, nom)
  return out
}
