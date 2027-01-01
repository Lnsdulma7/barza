// Écritures du japonais : kana, romaji (Hepburn), furigana (`食[た]べる`) et correction d'une réponse tapée.
// Choix de Léo (2026-12-31) : kanji avec furigana et romaji masquables ; la réponse est acceptée en kana, en romaji ou en kanji.
// Rien ici ne touche à l'écran : le moteur est testé à part (tests/ecritures-ja.test.ts).

import { shuffle, type Rng, type Verdict } from './quiz'

// ————— Tableaux de kana —————

/** Syllabes de base (hiragana) avec leur romaji Hepburn. L'ordre est celui des tableaux d'apprentissage. */
export const BASE_KANA: readonly [string, string][] = [
  ['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o'],
  ['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko'],
  ['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so'],
  ['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to'],
  ['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no'],
  ['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho'],
  ['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo'],
  ['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo'],
  ['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro'],
  ['わ', 'wa'], ['を', 'o'], ['ん', 'n'],
  ['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go'],
  ['ざ', 'za'], ['じ', 'ji'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo'],
  ['だ', 'da'], ['ぢ', 'ji'], ['づ', 'zu'], ['で', 'de'], ['ど', 'do'],
  ['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo'],
  ['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po'],
]

/** Syllabes contractées (« yōon ») : kana de la ligne en i + petit ゃ ゅ ょ. */
export const YOON_KANA: readonly [string, string][] = [
  ['きゃ', 'kya'], ['きゅ', 'kyu'], ['きょ', 'kyo'],
  ['しゃ', 'sha'], ['しゅ', 'shu'], ['しょ', 'sho'],
  ['ちゃ', 'cha'], ['ちゅ', 'chu'], ['ちょ', 'cho'],
  ['にゃ', 'nya'], ['にゅ', 'nyu'], ['にょ', 'nyo'],
  ['ひゃ', 'hya'], ['ひゅ', 'hyu'], ['ひょ', 'hyo'],
  ['みゃ', 'mya'], ['みゅ', 'myu'], ['みょ', 'myo'],
  ['りゃ', 'rya'], ['りゅ', 'ryu'], ['りょ', 'ryo'],
  ['ぎゃ', 'gya'], ['ぎゅ', 'gyu'], ['ぎょ', 'gyo'],
  ['じゃ', 'ja'], ['じゅ', 'ju'], ['じょ', 'jo'],
  ['びゃ', 'bya'], ['びゅ', 'byu'], ['びょ', 'byo'],
  ['ぴゃ', 'pya'], ['ぴゅ', 'pyu'], ['ぴょ', 'pyo'],
]

/** Petits kana d'emprunts (katakana surtout) : ファ, ティ, ウィ… */
const EXTRA_KANA: readonly [string, string][] = [
  ['ふぁ', 'fa'], ['ふぃ', 'fi'], ['ふぇ', 'fe'], ['ふぉ', 'fo'],
  ['てぃ', 'ti'], ['でぃ', 'di'], ['うぃ', 'wi'], ['うぇ', 'we'], ['うぉ', 'wo'],
  ['しぇ', 'she'], ['ちぇ', 'che'], ['じぇ', 'je'], ['つぁ', 'tsa'],
]

const LOWER = new Set(['ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ゃ', 'ゅ', 'ょ', 'ゎ'])

// ————— Conversions kana —————

/** Katakana → hiragana (même ligne, 96 positions plus bas). `ー` reste tel quel. */
export function toHiragana(s: string): string {
  return s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
}

/** Hiragana → katakana (pour les mots d'emprunt tapés au clavier romaji). */
export function toKatakana(s: string): string {
  return s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
}

const KANA_TO_ROMAJI = new Map<string, string>([...BASE_KANA, ...YOON_KANA, ...EXTRA_KANA])

/** Voyelle finale d'un romaji (pour allonger avec ー). */
const lastVowel = (r: string) => r.match(/[aiueo](?=[^aiueo]*$)/)?.[0] ?? ''

/** Romaji Hepburn d'un texte en kana (kanji et autres caractères laissés tels quels). */
export function kanaToRomaji(kana: string): string {
  const s = toHiragana(kana)
  let out = ''
  let doubled = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === 'っ') { doubled = true; continue }
    if (c === 'ー') { out += lastVowel(out); continue }
    const pair = s[i + 1] && LOWER.has(s[i + 1]) ? c + s[i + 1] : ''
    const chunk = pair && KANA_TO_ROMAJI.has(pair) ? pair : c
    if (chunk === pair) i++
    let r = KANA_TO_ROMAJI.get(chunk) ?? chunk
    if (doubled && /^[a-z]/.test(r)) r = (r.startsWith('ch') ? 't' : r[0]) + r
    doubled = false
    // ん devant une voyelle ou y : apostrophe (shin'ai) pour éviter l'ambiguïté avec na, ni…
    if (out.endsWith('n') && /^[aiueoy]/.test(r) && s[i - 1] === 'ん') out += "'"
    out += r
  }
  return out
}

/** Romaji de saisie → hiragana. Accepte Hepburn, Nihon-shiki/Kunrei (si, ti, tu, hu, sya…), `nn`/`n'` pour ん, consonne doublée pour っ, macrons et `ou`/`oo` pour les voyelles longues. */
const ROMAJI_TO_KANA = new Map<string, string>()
for (const [k, r] of [...BASE_KANA, ...YOON_KANA, ...EXTRA_KANA]) if (!ROMAJI_TO_KANA.has(r)) ROMAJI_TO_KANA.set(r, k)
for (const [r, k] of Object.entries({
  si: 'し', ti: 'ち', tu: 'つ', hu: 'ふ', zi: 'じ', di: 'ぢ', du: 'づ', wo: 'を',
  sya: 'しゃ', syu: 'しゅ', syo: 'しょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ',
  jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', cha: 'ちゃ', cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ',
  la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ', xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
  lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', ltu: 'っ', xtu: 'っ', ltsu: 'っ', xtsu: 'っ',
})) ROMAJI_TO_KANA.set(r, k)

const MACRON: Record<string, string> = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'ou', â: 'aa', î: 'ii', û: 'uu', ê: 'ee', ô: 'ou' }
const ROMAJI_LONG = Math.max(...[...ROMAJI_TO_KANA.keys()].map((k) => k.length))

/** Saisie en romaji → hiragana ; le texte qui n'est pas du romaji (kana, kanji, ponctuation) passe tel quel. */
export function romajiToKana(input: string): string {
  const s = input.normalize('NFC').toLowerCase().replace(/[āīūēōâîûêô]/g, (c) => MACRON[c])
  let out = ''
  for (let i = 0; i < s.length; ) {
    const c = s[i]
    if (!/[a-z']/.test(c)) { out += c; i++; continue }
    if (c === "'") { i++; continue }
    // ん : « nn », « n' », ou n devant une consonne (hors y) ou en fin de mot.
    if (c === 'n') {
      const nx = s[i + 1]
      if (nx === 'n' && !/[aiueoy]/.test(s[i + 2] ?? '')) { out += 'ん'; i += 2; continue }
      if (nx === "'" ) { out += 'ん'; i += 2; continue }
      if (nx === undefined || !/[aiueoy]/.test(nx)) { out += 'ん'; i++; continue }
    }
    // っ : consonne doublée (sauf n), « tch » → っち.
    if (/[bcdfghjkmpqrstvwxyz]/.test(c) && s[i + 1] === c) { out += 'っ'; i++; continue }
    if (c === 't' && s.startsWith('tch', i)) { out += 'っ'; i++; continue }
    let hit = ''
    for (let len = Math.min(ROMAJI_LONG, s.length - i); len >= 1; len--) {
      const k = ROMAJI_TO_KANA.get(s.slice(i, i + len))
      if (k) { hit = k; i += len; break }
    }
    if (hit) { out += hit; continue }
    out += c
    i++
  }
  return out
}

// ————— Furigana : `食[た]べる` —————

export interface RubySeg {
  /** Texte tel qu'il s'écrit (kanji ou kana). */
  base: string
  /** Lecture en kana quand le segment est annoté (furigana), sinon `undefined`. */
  reading?: string
}

/**
 * Découpe un texte annoté. Annotation : le ou les kanji qui précèdent, puis la lecture entre crochets :
 * `食[た]べる`, `日本語[にほんご]`, `お母[かあ]さん`. Les crochets plats `[ ]` sont réservés à cet usage dans le texte japonais.
 */
export function parseRuby(ruby: string): RubySeg[] {
  const segs: RubySeg[] = []
  const re = /([\p{Script=Han}々〆ヶ]+)\[([^\]]+)\]/gu
  let last = 0
  for (const m of ruby.matchAll(re)) {
    const i = m.index ?? 0
    if (i > last) segs.push({ base: ruby.slice(last, i) })
    segs.push({ base: m[1], reading: m[2] })
    last = i + m[0].length
  }
  if (last < ruby.length) segs.push({ base: ruby.slice(last) })
  return segs
}

/** Texte sans annotations : `食[た]べる` → `食べる`. */
export function plainOf(ruby: string): string {
  return parseRuby(ruby).map((s) => s.base).join('')
}

/** Lecture complète en kana : `食[た]べる` → `たべる`. */
export function readingOf(ruby: string): string {
  return parseRuby(ruby).map((s) => s.reading ?? s.base).join('')
}

/** Partage un texte annoté entre les morceaux consécutifs d'une phrase (mots touchables, trou) ; un groupe à cheval sur deux morceaux perd sa lecture. */
export function couperRuby(ruby: string, morceaux: readonly string[]): string[] {
  const segs = parseRuby(ruby)
  let k = 0
  let pris = 0
  return morceaux.map((m) => {
    let out = ''
    for (let reste = m.length; reste > 0 && k < segs.length; ) {
      const { base, reading } = segs[k]
      const n = Math.min(reste, base.length - pris)
      out += base.slice(pris, pris + n) + (reading && n === base.length ? `[${reading}]` : '')
      reste -= n
      pris += n
      if (pris === base.length) { k++; pris = 0 }
    }
    return out
  })
}

const PONCTUATION: Record<string, string> = { '。': '. ', '、': ', ', '！': '! ', '？': '? ', '：': ': ', '「': ' “', '」': '” ', '…': '… ', '・': ' ' }

/** Romaji d'une phrase annotée, fait pour être lu : espace devant les mots en kanji, particules は et へ lues « wa » et « e », ponctuation latine. */
export function romajiPhrase(ruby: string): string {
  let kana = ''
  let apresKanji = false
  for (const { base, reading } of parseRuby(ruby)) {
    if (!reading) kana += apresKanji ? base.replace(/^は/, 'わ').replace(/^へ/, 'え') : base
    else {
      if (!apresKanji) {
        // Juste avant un kanji, は et へ sont des particules ; お et ご de politesse restent collés au mot.
        kana = kana.replace(/([^は])は$/, '$1わ').replace(/(.)へ$/, '$1え')
        const fin = kana.length - (/お$|(^|[わがのをにとも、。「])ご$/.test(kana) ? 1 : 0)
        kana = `${kana.slice(0, fin)} ${kana.slice(fin)}`
      }
      kana += reading
    }
    apresKanji = !!reading
  }
  kana = kana.replace(/([^は])は(?=、)/g, '$1わ').replace(/(こんにち|こんばん|これ|それ|あれ|ここ|そこ|ぼく|きみ|あなた|わたし|さん|[でにと]|[ァ-ヶー])は/g, '$1わ')
  return kanaToRomaji(kana).replace(/[。、！？：「」…・]/g, (c) => PONCTUATION[c]).replace(/ +([.,!?”])/g, '$1').replace(/“ +/g, '“').replace(/\s+/g, ' ').trim()
}

/** Vrai si le texte contient des kanji (donc a besoin d'une lecture). */
export function hasKanji(s: string): boolean {
  return /\p{Script=Han}/u.test(s)
}

// ————— Réponse tapée —————

const CJK = /[\u3040-\u30ff\u3400-\u9fff]/

/** Vrai si une réponse attendue est écrite en japonais (kana ou kanji). */
export function isJapanese(s: string): boolean {
  return CJK.test(s)
}

const VOWEL_KANA: Record<string, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }

/** `ー` remplacé par la voyelle qu'il prolonge (コーヒー → こおひい), comme le fait la saisie en romaji. */
function expandLong(hira: string): string {
  let out = ''
  for (const c of hira) {
    if (c === 'ー' && out) {
      const v = kanaToRomaji(out.slice(-1)).match(/[aiueo]$/)?.[0]
      out += v ? VOWEL_KANA[v] : c
    } else out += c
  }
  return out
}

/** Forme de comparaison : NFKC (pleine largeur), sans espaces ni ponctuation japonaise ou latine, katakana → hiragana, `ー` développé. */
export function normalizeJa(s: string): string {
  return expandLong(toHiragana(
    s.normalize('NFKC').toLowerCase()
      .replace(/[\s.,!?;:…~〜・「」『』（）()[\]"'’、。！？]/g, ''),
  ))
}

/** Forme de comparaison de ce que tape l'apprenant : romaji converti en kana, sinon comme `normalizeJa`. */
export function normalizeTyped(s: string): string {
  const t = s.normalize('NFKC')
  return normalizeJa(/[a-zA-Zāīūēō]/.test(t) ? romajiToKana(t) : t)
}

/** Réponses acceptées pour un mot : écriture normale (kanji) et lecture (kana). `ruby` sert de lecture quand il existe. */
export function acceptedJa(text: string, ruby?: string): string[] {
  const out = new Set<string>([text])
  if (ruby) out.add(readingOf(ruby))
  else if (!hasKanji(text)) out.add(text)
  return [...out]
}

/**
 * Correction d'une réponse en japonais. « juste » : même écriture, même lecture, ou même romaji ;
 * « presque » : seul le syllabaire diffère (un mot en katakana tapé en hiragana, longueur d'une voyelle).
 */
export function gradeJa(input: string, accepted: string[]): Verdict {
  const typed = normalizeTyped(input)
  if (!typed) return 'faux'
  const exact = accepted.map(normalizeJa)
  if (exact.includes(typed)) return 'juste'
  // Longueur des voyelles : « ou » et « oo », voyelle doublée ou simple ne comptent pas comme une faute.
  const loose = (x: string) => kanaToRomaji(x).replace(/ou/g, 'o').replace(/([aiueo])\1/g, '$1')
  if (accepted.some((a) => loose(normalizeJa(a)) === loose(typed))) return 'presque'
  return 'faux'
}

// ————— Entraînement aux kana —————

export type Syllabaire = 'hiragana' | 'katakana'

export interface KanaQuestion {
  /** Signe montré. */
  kana: string
  /** Romaji attendu. */
  answer: string
  /** Quatre romaji, la bonne réponse comprise, dans l'ordre d'affichage. */
  choices: string[]
}

/** Syllabes d'entraînement d'un syllabaire (base, voisés et contractés), avec leur romaji. */
export function kanaPool(s: Syllabaire, withYoon = true): [string, string][] {
  const list = withYoon ? [...BASE_KANA, ...YOON_KANA] : [...BASE_KANA]
  // を, ぢ et づ se lisent comme お, じ et ず : ils gardent leur place dans le tableau mais pas dans l'entraînement (réponse ambiguë).
  return list.filter(([k]) => !'をぢづ'.includes(k)).map(([k, r]) => [s === 'katakana' ? toKatakana(k) : k, r])
}

/** `n` questions « quel romaji ? » sans doublon, avec trois mauvais choix tirés au hasard (jamais le même romaji). */
export function kanaQuiz(s: Syllabaire, n: number, rng: Rng = Math.random): KanaQuestion[] {
  const pool = kanaPool(s)
  return shuffle(pool, rng).slice(0, n).map(([kana, answer]) => {
    const others = [...new Set(shuffle(pool, rng).map(([, r]) => r).filter((r) => r !== answer))].slice(0, 3)
    return { kana, answer, choices: shuffle([answer, ...others], rng) }
  })
}
