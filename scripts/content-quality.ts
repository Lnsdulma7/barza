// Garde-fous de qualité du contenu (Barza v9). Sans locuteur natif payé, ce sont des contrôles automatiques,
// à ajouter à la relecture indépendante, jamais à la remplacer : orthographe (dictionnaires Hunspell), typographie
// de chaque langue, exemples qui contiennent bien leur mot, étapes de relecture notées dans le journal du pack.
// Les packs d'une autre langue que le roumain sont contrôlés strictement (erreurs bloquantes) ; la traduction
// française des packs roumains, déjà relue à la main, ne produit que des avertissements.
import { isJapanese } from '../src/engine/ecritures-ja.ts'
import { isKorean } from '../src/engine/ecritures-ko.ts'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import dictEn from 'dictionary-en'
import dictFr from 'dictionary-fr'
import dictEs from 'dictionary-es'
import dictDe from 'dictionary-de'
import dictIt from 'dictionary-it'
import dictRu from 'dictionary-ru'
import dictPl from 'dictionary-pl'
import dictEl from 'dictionary-el'
import dictUk from 'dictionary-uk'
import dictKo from 'dictionary-ko'
import type { Pack } from '../src/engine/content-types.ts'
import { LANGS, type LangCode } from '../src/engine/langs.ts'

export interface QualityProblem { pack: string; item?: string; message: string }
export interface QualityReport { errors: QualityProblem[]; warnings: QualityProblem[] }

// Nodehun est le vrai Hunspell (module natif, outil de développement seulement) : il gère les mots composés allemands et
// le dictionnaire italien, que la version en JavaScript pur (nspell) ne savait pas traiter.
const { Nodehun } = createRequire(import.meta.url)('nodehun') as typeof import('nodehun')
type Dict = { aff: Uint8Array; dic: Uint8Array }
const DICTIONARIES: Partial<Record<LangCode, Dict>> = { en: dictEn, fr: dictFr, es: dictEs, de: dictDe, it: dictIt, ru: dictRu, pl: dictPl, el: dictEl, uk: dictUk, ko: dictKo }

type Speller = InstanceType<typeof Nodehun>
const spellers = new Map<LangCode, Speller | null>()

/** Mots acceptés en plus du dictionnaire : prénoms, noms propres, mots de la langue du jeu (content/lexique/<langue>.txt). */
const LEXICON_DIR = fileURLToPath(new URL('../content/lexique/', import.meta.url))
function lexicon(lang: LangCode, name: string = lang): string[] {
  const file = `${LEXICON_DIR}${name}.txt`
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8').split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean)
}

/** Nodehun transmet le dictionnaire à Hunspell sans sa longueur : sans octet nul à la fin, il lit au-delà et, de temps en temps,
 *  tout le dictionnaire devient faux (« flores », « tiene » inconnus). */
const termine = (d: Uint8Array) => Buffer.concat([d, Buffer.from([0])])

function speller(lang: LangCode): Speller | null {
  if (spellers.has(lang)) return spellers.get(lang)!
  const dict = DICTIONARIES[lang]
  const s = dict ? new Nodehun(termine(dict.aff), termine(dict.dic)) : null
  if (s && lang === 'ko') {
    // Le dictionnaire coréen (règles de composés) ignore les mots ajoutés par addSync : le lexique est consulté à part.
    const extra = new Set(lexicon(lang))
    const wrapped = { spellSync: (w: string) => extra.has(w) || s.spellSync(w) } as unknown as Speller
    spellers.set(lang, wrapped)
    return wrapped
  } else if (s) for (const w of lexicon(lang)) s.addSync(w)
  spellers.set(lang, s)
  return s
}

/** Retire ce qui n'est pas dans la langue contrôlée : Markdown, marques de trou, mots étrangers cités entre « » ou en italique/gras. */
export function plainText(raw: string, lang?: LangCode): string {
  // Une citation courte (4 mots au plus) est un mot étranger montré en exemple.
  // Une citation longue n'est gardée que si elle est bien écrite dans la langue contrôlée (plus de la moitié de ses mots y sont connus).
  const quote = (_all: string, inner: string) => {
    const words = inner.match(WORD) ?? []
    const s = lang ? speller(lang) : null
    const mine = s ? words.filter((w) => s.spellSync(w) || s.spellSync(w.toLowerCase())).length : 0
    return words.length > 4 && s && mine * 2 > words.length ? ` ${inner} ` : ' '
  }
  return raw
    .replace(/\[\[([^\]|#]*)[^\]]*\]\]/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, quote)
    .replace(/\*([^*]+)\*/g, quote)
    .replace(/«([^»]*)»/g, quote)
    .replace(/»([^«]*)«/g, quote) // guillemets allemands »…«
    .replace(/\{\{([^}]*)\}\}/g, '$1')
    .replace(/[|#>_`~]/g, ' ')
}

const WORD = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu

/** Mots inconnus du dictionnaire de la langue (hors lexique et hors `known`, les mots étrangers que le pack enseigne). */
export function misspelled(text: string, lang: LangCode, known: ReadonlySet<string> = new Set()): string[] {
  const s = speller(lang)
  if (!s) return []
  const bad: string[] = []
  const ok = (w: string) => s.spellSync(w) || s.spellSync(w.toLowerCase())
  for (const w of plainText(text, lang).match(WORD) ?? []) {
    if (ok(w) || known.has(w.toLowerCase())) continue
    const parts = w.split(/['’-]/).filter((p) => p.length > 1)
    if (parts.length > 1 && parts.every((p) => ok(p) || known.has(p.toLowerCase()))) continue
    if (/^['’-]*$/.test(w) || w.length === 1) continue
    bad.push(w)
  }
  return bad
}

/** Règles de typographie propres à une langue. Chaque règle vise un texte écrit dans cette langue. */
interface TypoRule { name: string; bad: RegExp; why: string }
const COMMON: TypoRule[] = [
  { name: 'double espace', bad: /  +/, why: 'plusieurs espaces de suite' },
  { name: 'espace en bord', bad: /^\s|\s$/, why: 'espace au début ou à la fin' },
  { name: 'espace avant , .', bad: /\s[,.](?!\.)/, why: 'espace avant une virgule ou un point' },
  { name: 'trois points', bad: /\.\.\./, why: 'utiliser le caractère … et non trois points' },
  { name: 'guillemets droits', bad: /"/, why: 'guillemets droits : utiliser « » (français) ou “ ” (anglais)' },
]
const FRENCH_SPACING: TypoRule = { name: 'espace avant ? ! ; :', bad: /(?!\p{Script=Hangul})[\p{L}\p{N})»…][?!;:](?=\s|$)/u, why: 'en français, une espace (insécable de préférence) précède ? ! ; :' }
const NO_SPACE_BEFORE: TypoRule = { name: 'espace avant ? ! ; :', bad: /\s[?!;:](?=\s|$)/, why: 'dans cette langue, aucune espace avant ? ! ; :' }
const TYPO: Partial<Record<LangCode, TypoRule[]>> = {
  fr: [...COMMON.filter((r) => r.name !== 'guillemets droits'), FRENCH_SPACING, { name: 'guillemets droits', bad: /"/, why: 'guillemets droits : utiliser « »' }],
  en: [...COMMON, NO_SPACE_BEFORE, { name: 'apostrophe courbe', bad: /’/, why: 'apostrophe courbe : ce pack utilise l\'apostrophe droite \'' }],
  es: [...COMMON, NO_SPACE_BEFORE, { name: '¿ sans ?', bad: /¿[^?]*$|^[^¿]*\?/, why: 'point d\'interrogation espagnol : ¿ au début et ? à la fin' }],
  it: [...COMMON, NO_SPACE_BEFORE],
  de: [...COMMON, NO_SPACE_BEFORE],
  pl: [...COMMON, NO_SPACE_BEFORE],
  el: [...COMMON, NO_SPACE_BEFORE, { name: 'lettre latine dans un mot grec', bad: /[\p{Script=Greek}][A-Za-z]|[A-Za-z][\p{Script=Greek}]/u, why: 'lettre latine mêlée à des lettres grecques dans un même mot (homoglyphe : a, o, e, v, n…)' }],
  uk: [...COMMON, NO_SPACE_BEFORE, { name: 'lettre latine dans un mot ukrainien', bad: /[\p{Script=Cyrillic}][A-Za-z]|[A-Za-z][\p{Script=Cyrillic}]/u, why: 'lettre latine mêlée à des lettres cyrilliques dans un même mot (homoglyphe : a, e, o, p, c, x, i…)' }],
  ru: [...COMMON, NO_SPACE_BEFORE, { name: 'lettre latine dans un mot russe', bad: /[\p{Script=Cyrillic}][A-Za-z]|[A-Za-z][\p{Script=Cyrillic}]/u, why: 'lettre latine mêlée à des lettres cyrilliques dans un même mot (homoglyphe : a, e, o, p, c, x…)' }],
}

type Kind = 'learned' | 'source'
export interface Found { path: string; lang: LangCode; kind: Kind; text: string; sentence: boolean }

const isLang = (k: string): k is LangCode => (LANGS as readonly string[]).includes(k)

/** Tous les textes d'un élément, avec leur langue : texte appris sous `text`, traductions et explications sous le code de langue. */
export function* texts(item: Record<string, unknown>, id: string, learned: LangCode): Generator<Found> {
  const walk = function* (v: unknown, path: string, inExercise: boolean): Generator<Found> {
    if (Array.isArray(v)) { for (const [i, x] of v.entries()) yield* walk(x, `${path}[${i}]`, inExercise); return }
    if (!v || typeof v !== 'object') return
    for (const [k, x] of Object.entries(v)) {
      const p = `${path}.${k}`
      if (typeof x === 'string') {
        if (k === 'text' || k === 'teaser') yield { path: p, lang: learned, kind: 'learned', text: learned === 'ko' ? x.replace(/[\p{Script=Latin}][\p{Script=Latin}'’-]*/gu, ' ') : x, sentence: k === 'text' && /[.!?]$/.test(x) }
        else if (isLang(k) && k !== 'ro') yield { path: p, lang: k, kind: 'source', text: x, sentence: false }
      } else if (k === 'accept' || k === 'options') {
        // Coréen : les options d'exercice sont des distracteurs volontairement faux (춥을, 크은…) : pas de contrôle orthographique.
        if (learned === 'ko' && k === 'options') continue
        for (const s of Object.values(x as object).flat() as string[]) if (typeof s === 'string') yield { path: p, lang: learned, kind: 'learned', text: s, sentence: false }
      } else if (k === 'review' || k === 'forms' || k === 'tags') continue
      else yield* walk(x, p, inExercise)
    }
  }
  const t = item as { prompt?: string }
  // Coréen : l'énoncé mêle hangeul et indices en français (« (manger) », « plutôt ») ; on ne contrôle que le hangeul.
  if (typeof t.prompt === 'string') yield { path: `${id}.prompt`, lang: learned, kind: 'learned', text: learned === 'ko' ? t.prompt.replace(/[\p{Script=Latin}][\p{Script=Latin}'’-]*/gu, ' ') : t.prompt, sentence: true }
  yield* walk(item, id, false)
}

const norm = (s: string) => s.normalize('NFC').toLowerCase()

/** Mots significatifs d'une entrée (sans parenthèses ni articles courts) : « (to) be » donne « be », « der Tisch » donne « tisch ». */
const significant = (entry: string): string[] => {
  const words = norm(entry).replace(/\([^)]*\)/g, ' ').match(WORD) ?? []
  const long = words.filter((w) => w.length >= 3)
  return long.length ? long : words
}

/** Le mot (ou une de ses formes) doit apparaître, entier ou avec une terminaison, dans chacun de ses exemples. */
function exampleContainsWord(item: { text: string; forms?: Record<string, string>; alt?: { text: string }[] }, example: string): boolean {
  // Japonais : pas d'espaces entre les mots, on cherche le mot (ou son radical : 食べる → 食べ) dans la phrase.
  if (isJapanese(item.text)) {
    const cands = [item.text, ...(item.alt ?? []).map((a) => a.text)].flatMap((w) => (w.length >= 2 && /[\u3041-\u3096]$/.test(w) ? [w, w.slice(0, -1)] : [w]))
    // Verbes en する (勉強する → 勉強します) : le nom suffit.
    for (const w of [item.text]) if (w.length > 2 && w.endsWith('する')) cands.push(w.slice(0, -2))
    return cands.some((w) => example.includes(w))
  }
  // Coréen : les mots sont suivis de particules et de terminaisons collées ; on cherche le mot, son radical (먹다 → 먹),
  // le nom des verbes en 하다 (공부하다 → 공부) ou une forme donnée (forms.exemple : 듣다 → 들어요) dans la phrase, espaces ignorés.
  if (isKorean(item.text)) {
    const phrase = example.normalize('NFC').replace(/\s/g, '')
    const cands = [item.text, ...Object.values(item.forms ?? {}), ...(item.alt ?? []).map((a) => a.text)].flatMap((w) => {
      const racine = w.endsWith('다') && w.length >= 2 ? [w.slice(0, -1)] : []
      return [w, ...racine, ...(w.endsWith('하다') && w.length > 2 ? [w.slice(0, -2)] : [])]
    })
    return cands.some((w) => w.replace(/\s/g, '') && phrase.includes(w.replace(/\s/g, '')))
  }
  // Une élision (« l’eau », « j’aime ») colle le mot à son voisin : on compare aussi les morceaux de part et d'autre de l'apostrophe.
  const tokens = new Set((norm(example).match(WORD) ?? []).flatMap((t) => [t, ...t.split(/['’]/)]))
  const entries = [item.text, ...Object.values(item.forms ?? {}), ...(item.alt ?? []).map((a) => a.text)]
  // Verbes réfléchis slaves (russe, ukrainien : -ся) : le radical suffit, la terminaison réfléchie et la personne changent à chaque forme.
  // Swahili : le radical (forms.tema) se glisse dans le mot (ni-na-soma, wa-li-soma, m-zuri, ki-zuri) : il suffit qu'un mot de l'exemple le contienne.
  const tema = (item.forms as Record<string, string> | undefined)?.tema
  if (tema && tema.length >= 2 && [...tokens].some((t) => t.includes(norm(tema)))) return true
  const stems = entries.flatMap(significant).filter((w) => /[\p{Script=Cyrillic}]{6,}ся$/u.test(w)).map((w) => w.slice(0, -2)).map((w) => w.slice(0, Math.max(4, Math.min(5, w.length - 3))))
  if (stems.some((st) => [...tokens].some((t) => t.startsWith(st)))) return true
  return entries.flatMap(significant).flatMap((w) => [w, ...w.split(/['’]/)]).some((w) => tokens.has(w) || (w.length >= 4 && [...tokens].some((t) => t.startsWith(w.slice(0, Math.max(3, w.length - 2))))))
}

const cognates = new Map<LangCode, Set<string>>()
/** Mots identiques dans la langue apprise et en français (restaurant, table…) : jamais une fuite. */
function cognateSet(lang: LangCode): Set<string> {
  if (!cognates.has(lang)) cognates.set(lang, new Set(lexicon(lang, `cognats.${lang}`).map(norm)))
  return cognates.get(lang)!
}

/** Contrôles de qualité d'un ensemble de packs. */
export function qualityReport(packs: Pack[]): QualityReport {
  const errors: QualityProblem[] = []
  const warnings: QualityProblem[] = []
  for (const pack of packs) {
    const pid = pack.pack.id
    const strict = pack.lang !== 'ro'
    /** Pack non roumain : erreur bloquante. Pack roumain : avertissement seulement pour la traduction française (`soft`), erreur sinon. */
    const add = (item: string | undefined, message: string, level: 'error' | 'warn' | 'warn-in-ro' = 'error') =>
      (level === 'warn' || (level === 'warn-in-ro' && !strict) ? warnings : errors).push({ pack: pid, item, message })

    // Étapes de relecture : un pack d'une autre langue n'est « validé » qu'avec une relecture indépendante notée.
    if (strict && !pack.pack.changelog.some((c) => /relecture ind[ée]pendante/i.test(c.note)))
      errors.push({ pack: pid, message: 'journal du pack : aucune « relecture indépendante » notée (ajouter une entrée au changelog après la passe du relecteur)' })

    // Mots de la langue apprise que le pack enseigne : acceptés quand une explication française les cite.
    const taught = new Set<string>()
    for (const item of pack.items)
      for (const f of texts(item as unknown as Record<string, unknown>, item.id, pack.lang))
        if (f.kind === 'learned') for (const w of plainText(f.text).match(WORD) ?? []) taught.add(w.toLowerCase())

    for (const item of pack.items) {
      const rec = item as unknown as Record<string, unknown>
      for (const f of texts(rec, item.id, pack.lang)) {
        // Typographie : la langue du texte décide des règles ; pour le roumain, les règles existantes de content-check s'appliquent.
        // La typographie d'une citation est celle de sa propre langue : citation entre « », ou question citée en italique (`*Ce îți trebuie?*`).
        const typed = f.text.replace(/«[^»]*»/g, '« »').replace(/\*[^*\n]*(?:\*\*[^*\n]+\*\*[^*\n]*)*\?\*/g, '*…*')
        for (const r of TYPO[f.lang] ?? []) if (r.bad.test(typed)) add(item.id, `${f.path} : ${r.why} (« ${f.text.slice(0, 40)} »)`, f.lang === 'fr' && pack.lang === 'ro' ? 'warn-in-ro' : 'error')
        // Orthographe.
        const bad = [...new Set(misspelled(f.text, f.lang, f.kind === 'source' ? taught : undefined))]
        if (bad.length) add(item.id, `${f.path} : mot(s) inconnu(s) du dictionnaire ${f.lang} : ${bad.slice(0, 6).join(', ')} (faute, ou à ajouter à content/lexique/${f.lang}.txt)`, (f.lang === 'fr' || f.kind === 'source') && pack.lang === 'ro' ? 'warn-in-ro' : 'error')
        // Phrase : majuscule initiale.
        if (f.kind === 'learned' && f.sentence && /^\p{Ll}/u.test(f.text) && pack.lang !== 'ro') add(item.id, `${f.path} : une phrase commence par une majuscule (« ${f.text.slice(0, 40)} »)`)
      }
      if ((item.type === 'vocab' || item.type === 'phrase') && pack.lang !== 'ro') {
        if (item.type === 'vocab')
          for (const [i, e] of item.examples.entries())
            if (!exampleContainsWord(item, e.text)) add(item.id, `exemple ${i + 1} : ne contient pas le mot « ${item.text} » ni une de ses formes (« ${e.text} »)`)
        if (!item.examples.length && item.type === 'vocab') add(item.id, 'aucun exemple')
        const cognates = cognateSet(pack.lang)
        const frWords = new Set(norm(plainText(item.fr)).match(WORD) ?? [])
        if (item.text.length > 3 && !cognates.has(norm(item.text)) && significant(item.text).every((w) => frWords.has(w)))
          add(item.id, `la traduction contient le mot appris « ${item.text} » (fuite de la réponse ; si c'est un vrai cognat, l'ajouter à content/lexique/cognats.${pack.lang}.txt)`)
      }
    }
  }
  return { errors, warnings }
}

/** Phrases à soumettre à un correcteur de grammaire : lignes `id<TAB>langue<TAB>texte`. Seules les vraies phrases (3 mots ou plus) comptent. */
export function grammarSegments(packs: Pack[]): { id: string; lang: LangCode; text: string }[] {
  const out: { id: string; lang: LangCode; text: string }[] = []
  // Les packs roumains sont écartés : leurs explications françaises citent du roumain, ce qui donne trop de faux positifs.
  for (const pack of packs.filter((p) => p.lang !== 'ro'))
    for (const item of pack.items)
      for (const f of texts(item as unknown as Record<string, unknown>, item.id, pack.lang)) {
        // Les explications en français citent de l'anglais entre « » : une fois les citations retirées, la phrase n'a plus de sens pour le correcteur.
        if (/\.(body|idea|pitfall|explain|instruction|note)\./.test(f.path)) continue
        const plain = plainText(f.text, f.lang).replace(/\s+/g, ' ').trim()
        if ((plain.match(WORD) ?? []).length < 3) continue
        out.push({ id: `${pack.pack.id}\t${item.id}\t${f.path}`, lang: f.lang, text: plain })
      }
  return out
}
