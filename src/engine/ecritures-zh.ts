// Écritures du chinois : pinyin à accents, tons, annotation `你[nǐ]好[hǎo]` et correction d'une réponse tapée.
// Choix de Léo (2027-01-01) : caractères simplifiés ; pinyin à accents avec une couleur par ton, masquable ;
// la réponse est acceptée en caractères, en pinyin à accents ou à chiffres (ni3 hao3) ; sans tons c'est « presque ».
// Rien ici ne touche à l'écran : le moteur est testé à part (tests/ecritures-zh.test.ts).

import { shuffle, type Rng, type Verdict } from './quiz'

// ————— Pinyin et tons —————

const MARKS: Record<string, string[]> = {
  a: ['a', 'ā', 'á', 'ǎ', 'à'], e: ['e', 'ē', 'é', 'ě', 'è'], i: ['i', 'ī', 'í', 'ǐ', 'ì'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò'], u: ['u', 'ū', 'ú', 'ǔ', 'ù'], ü: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
}
const MARK_TO: Record<string, [string, number]> = {}
for (const [v, forms] of Object.entries(MARKS)) forms.forEach((f, tone) => { if (tone > 0) MARK_TO[f] = [v, tone] })

/** Ton d'une syllabe à accents : 1 à 4, 5 pour le ton neutre (aucun accent). `ma` → 5, `mǎ` → 3. */
export function toneOf(syllable: string): 1 | 2 | 3 | 4 | 5 {
  for (const c of syllable.normalize('NFC')) if (MARK_TO[c]) return MARK_TO[c][1] as 1 | 2 | 3 | 4
  return 5
}

/** Syllabe sans accent de ton (le ü est gardé) : `nǐ` → `ni`, `nǚ` → `nü`. */
export function stripTone(syllable: string): string {
  return [...syllable.normalize('NFC')].map((c) => MARK_TO[c]?.[0] ?? c).join('')
}

/** Place l'accent de ton sur la bonne voyelle : a ou e d'abord, `ou` sur le o, sinon la dernière voyelle. */
function addTone(base: string, tone: number): string {
  if (tone < 1 || tone > 4) return base
  const lower = base
  let idx = lower.search(/[ae]/)
  if (idx < 0 && lower.includes('ou')) idx = lower.indexOf('o')
  if (idx < 0) for (let i = lower.length - 1; i >= 0; i--) if (/[iouü]/.test(lower[i])) { idx = i; break }
  if (idx < 0) return base
  return lower.slice(0, idx) + MARKS[lower[idx]][tone] + lower.slice(idx + 1)
}

/** Une syllabe tapée avec chiffre de ton (`ni3`, `lv4`, `nu:3`) → accents (`nǐ`, `lǜ`). Sans chiffre : inchangée. */
export function digitsToMarks(syllable: string): string {
  const m = syllable.toLowerCase().match(/^([a-züv:]+?)([0-5])$/)
  if (!m) return syllable.toLowerCase().replace(/u:|v/g, 'ü')
  const base = m[1].replace(/u:|v/g, 'ü')
  return addTone(base, Number(m[2]))
}

/** Pinyin tapé ou attendu, ramené à une forme de comparaison : accents, minuscules, sans espaces ni apostrophes. */
export function normalizePinyin(s: string): string {
  const words = s.normalize('NFKC').toLowerCase().replace(/[.,!?;:…~、。！？，'’\-"«»()]/g, ' ').split(/\s+/).filter(Boolean)
  return words.map((w) => w.replace(/[a-züv:]+[0-5]?/g, (syl) => digitsToMarks(syl))).join('').normalize('NFC')
}

/** Comparaison sans tons (`nǐhǎo` → `nihao`, ü → u). */
export function toneless(s: string): string {
  return stripTone(normalizePinyin(s)).replace(/ü/g, 'u')
}

// ————— Annotation : `你[nǐ]好[hǎo]` —————

export interface PinyinSeg {
  /** Texte tel qu'il s'écrit (un caractère annoté, ou du texte non annoté : ponctuation, chiffres…). */
  base: string
  /** Syllabe en pinyin à accents quand le segment est annoté, sinon `undefined`. */
  reading?: string
}

/** Découpe un texte annoté : un caractère, puis sa syllabe entre crochets (`儿[r]` pour le suffixe -r). */
export function parsePinyin(annotated: string): PinyinSeg[] {
  const segs: PinyinSeg[] = []
  const re = /(\p{Script=Han})\[([^\]]+)\]/gu
  let last = 0
  for (const m of annotated.matchAll(re)) {
    const i = m.index ?? 0
    if (i > last) segs.push({ base: annotated.slice(last, i) })
    segs.push({ base: m[1], reading: m[2] })
    last = i + m[0].length
  }
  if (last < annotated.length) segs.push({ base: annotated.slice(last) })
  return segs
}

/**
 * Répartit un texte annoté sur des morceaux consécutifs du même texte (mots touchables et texte entre eux) :
 * `sliceRuby(['你好', '，吗'], '你[nǐ]好[hǎo]，吗[ma]')` → `['你[nǐ]好[hǎo]', '，吗[ma]']`.
 * Renvoie `null` si les morceaux ne recouvrent pas exactement le texte annoté (l'appelant affiche alors le texte brut).
 */
export function sliceRuby(chunks: readonly string[], annotated: string): string[] | null {
  const units: { base: string; reading?: string }[] = []
  for (const s of parsePinyin(annotated)) {
    if (s.reading) units.push(s as { base: string; reading: string })
    else for (const ch of s.base) units.push({ base: ch })
  }
  const out: string[] = []
  let k = 0
  for (const c of chunks) {
    let acc = ''
    for (const ch of c) {
      const u = units[k++]
      if (!u || u.base !== ch) return null
      acc += u.reading ? `${u.base}[${u.reading}]` : u.base
    }
    out.push(acc)
  }
  return k === units.length ? out : null
}

/** Texte sans annotations : `你[nǐ]好[hǎo]` → `你好`. */
export function plainHanzi(annotated: string): string {
  return parsePinyin(annotated).map((s) => s.base).join('')
}

/** Pinyin lisible de tout le texte : `你[nǐ]好[hǎo]` → `nǐ hǎo` (espaces entre les syllabes, pas devant la ponctuation). */
export function pinyinOf(annotated: string): string {
  const PONCT: Record<string, string> = { '，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '；': ';', '：': ':' }
  let out = ''
  for (const s of parsePinyin(annotated)) {
    if (s.reading) out += ' ' + s.reading
    else out += s.base.replace(/[，。！？、；：]/g, (c) => PONCT[c]).replace(/\s+/g, ' ')
  }
  return out.replace(/\s+([,.!?;:])/g, '$1').replace(/\s+/g, ' ').trim()
}

/** Vrai si le texte contient des caractères chinois (donc a besoin de pinyin). */
export function hasHanzi(s: string): boolean {
  return /\p{Script=Han}/u.test(s)
}

/** Classe CSS du ton d'une syllabe : `ton1` … `ton5`. */
export function toneClass(syllable: string): string {
  return `ton${toneOf(syllable)}`
}

// ————— Réponse tapée —————

/** Vrai si la liste de réponses attendues est du chinois : des caractères, aucun kana (un mot japonais a toujours sa lecture en kana). */
export function isChineseAnswer(accepted: readonly string[]): boolean {
  return accepted.some(hasHanzi) && !accepted.some((a) => /[\u3040-\u30ff]/.test(a))
}

/** Forme de comparaison des caractères : NFKC, sans espaces ni ponctuation chinoise ou latine. */
export function normalizeHanzi(s: string): string {
  return s.normalize('NFKC').toLowerCase().replace(/[\s.,!?;:…~、。！？，；：「」『』《》（）()[\]"'’·-]/g, '')
}

/** Réponses acceptées pour un mot : les caractères et le pinyin à accents (`pinyin` = texte annoté du pack). */
export function acceptedZh(text: string, annotated?: string): string[] {
  const out = new Set<string>([text])
  if (annotated) out.add(pinyinOf(annotated))
  return [...out]
}

/**
 * Correction d'une réponse en chinois. « juste » : mêmes caractères, ou même pinyin (accents ou chiffres) ;
 * « presque » : les bonnes syllabes mais sans tons (ou avec un ton neutre omis).
 */
export function gradeZh(input: string, accepted: string[]): Verdict {
  const raw = input.normalize('NFKC').trim()
  if (!raw) return 'faux'
  if (hasHanzi(raw)) return accepted.filter(hasHanzi).some((a) => normalizeHanzi(a) === normalizeHanzi(raw)) ? 'juste' : 'faux'
  const typed = normalizePinyin(raw)
  if (!typed) return 'faux'
  const pin = accepted.filter((a) => !hasHanzi(a))
  if (pin.some((a) => normalizePinyin(a) === typed)) return 'juste'
  // Sans aucun ton tapé (ni accent, ni chiffre) : les bonnes syllabes comptent « presque ».
  const sansTon = !/[0-5]/.test(raw) && stripTone(raw.toLowerCase().normalize('NFC')) === raw.toLowerCase().normalize('NFC')
  if (sansTon && pin.some((a) => toneless(a) === toneless(raw))) return 'presque'
  return 'faux'
}

// ————— Entraînement aux tons et au pinyin —————

export interface ToneSet {
  syllable: string
  /** Un caractère par ton ; le ton neutre quand il existe est le 5e. */
  chars: { hanzi: string; pinyin: string }[]
}

/** Syllabes à quatre tons (ou cinq) pour s'entraîner à les distinguer à l'oreille. */
export const TONE_SETS: readonly ToneSet[] = [
  { syllable: 'ma', chars: [{ hanzi: '妈', pinyin: 'mā' }, { hanzi: '麻', pinyin: 'má' }, { hanzi: '马', pinyin: 'mǎ' }, { hanzi: '骂', pinyin: 'mà' }, { hanzi: '吗', pinyin: 'ma' }] },
  { syllable: 'shi', chars: [{ hanzi: '诗', pinyin: 'shī' }, { hanzi: '十', pinyin: 'shí' }, { hanzi: '史', pinyin: 'shǐ' }, { hanzi: '是', pinyin: 'shì' }] },
  { syllable: 'yi', chars: [{ hanzi: '一', pinyin: 'yī' }, { hanzi: '姨', pinyin: 'yí' }, { hanzi: '椅', pinyin: 'yǐ' }, { hanzi: '意', pinyin: 'yì' }] },
  { syllable: 'ba', chars: [{ hanzi: '八', pinyin: 'bā' }, { hanzi: '拔', pinyin: 'bá' }, { hanzi: '把', pinyin: 'bǎ' }, { hanzi: '爸', pinyin: 'bà' }] },
  { syllable: 'wen', chars: [{ hanzi: '温', pinyin: 'wēn' }, { hanzi: '文', pinyin: 'wén' }, { hanzi: '吻', pinyin: 'wěn' }, { hanzi: '问', pinyin: 'wèn' }] },
  { syllable: 'tang', chars: [{ hanzi: '汤', pinyin: 'tāng' }, { hanzi: '糖', pinyin: 'táng' }, { hanzi: '躺', pinyin: 'tǎng' }, { hanzi: '烫', pinyin: 'tàng' }] },
  { syllable: 'qi', chars: [{ hanzi: '七', pinyin: 'qī' }, { hanzi: '骑', pinyin: 'qí' }, { hanzi: '起', pinyin: 'qǐ' }, { hanzi: '气', pinyin: 'qì' }] },
  { syllable: 'mai', chars: [{ hanzi: '埋', pinyin: 'mái' }, { hanzi: '买', pinyin: 'mǎi' }, { hanzi: '卖', pinyin: 'mài' }] },
  { syllable: 'fu', chars: [{ hanzi: '夫', pinyin: 'fū' }, { hanzi: '福', pinyin: 'fú' }, { hanzi: '府', pinyin: 'fǔ' }, { hanzi: '父', pinyin: 'fù' }] },
  { syllable: 'xi', chars: [{ hanzi: '西', pinyin: 'xī' }, { hanzi: '习', pinyin: 'xí' }, { hanzi: '喜', pinyin: 'xǐ' }, { hanzi: '细', pinyin: 'xì' }] },
]

/** Sons de départ du pinyin (initiales) avec un caractère d'exemple qu'on peut écouter. */
export const INITIALS: readonly { sign: string; hanzi: string; pinyin: string }[] = [
  { sign: 'b', hanzi: '爸', pinyin: 'bà' }, { sign: 'p', hanzi: '怕', pinyin: 'pà' }, { sign: 'm', hanzi: '妈', pinyin: 'mā' }, { sign: 'f', hanzi: '发', pinyin: 'fā' },
  { sign: 'd', hanzi: '大', pinyin: 'dà' }, { sign: 't', hanzi: '他', pinyin: 'tā' }, { sign: 'n', hanzi: '那', pinyin: 'nà' }, { sign: 'l', hanzi: '拉', pinyin: 'lā' },
  { sign: 'g', hanzi: '哥', pinyin: 'gē' }, { sign: 'k', hanzi: '可', pinyin: 'kě' }, { sign: 'h', hanzi: '喝', pinyin: 'hē' },
  { sign: 'j', hanzi: '鸡', pinyin: 'jī' }, { sign: 'q', hanzi: '七', pinyin: 'qī' }, { sign: 'x', hanzi: '西', pinyin: 'xī' },
  { sign: 'zh', hanzi: '知', pinyin: 'zhī' }, { sign: 'ch', hanzi: '吃', pinyin: 'chī' }, { sign: 'sh', hanzi: '书', pinyin: 'shū' }, { sign: 'r', hanzi: '日', pinyin: 'rì' },
  { sign: 'z', hanzi: '做', pinyin: 'zuò' }, { sign: 'c', hanzi: '菜', pinyin: 'cài' }, { sign: 's', hanzi: '三', pinyin: 'sān' },
  { sign: 'y', hanzi: '一', pinyin: 'yī' }, { sign: 'w', hanzi: '我', pinyin: 'wǒ' },
]

/** Sons d'arrivée du pinyin (finales) avec un caractère d'exemple. */
export const FINALS: readonly { sign: string; hanzi: string; pinyin: string }[] = [
  { sign: 'a', hanzi: '啊', pinyin: 'a' }, { sign: 'ai', hanzi: '爱', pinyin: 'ài' }, { sign: 'ei', hanzi: '给', pinyin: 'gěi' }, { sign: 'ao', hanzi: '好', pinyin: 'hǎo' },
  { sign: 'ou', hanzi: '狗', pinyin: 'gǒu' }, { sign: 'an', hanzi: '山', pinyin: 'shān' }, { sign: 'en', hanzi: '人', pinyin: 'rén' }, { sign: 'ang', hanzi: '房', pinyin: 'fáng' },
  { sign: 'eng', hanzi: '朋', pinyin: 'péng' }, { sign: 'ong', hanzi: '中', pinyin: 'zhōng' }, { sign: 'ia', hanzi: '家', pinyin: 'jiā' }, { sign: 'ie', hanzi: '谢', pinyin: 'xiè' },
  { sign: 'iao', hanzi: '小', pinyin: 'xiǎo' }, { sign: 'iu', hanzi: '六', pinyin: 'liù' }, { sign: 'ian', hanzi: '天', pinyin: 'tiān' }, { sign: 'in', hanzi: '心', pinyin: 'xīn' },
  { sign: 'iang', hanzi: '想', pinyin: 'xiǎng' }, { sign: 'ing', hanzi: '听', pinyin: 'tīng' }, { sign: 'iong', hanzi: '用', pinyin: 'yòng' }, { sign: 'ua', hanzi: '花', pinyin: 'huā' },
  { sign: 'uo', hanzi: '我', pinyin: 'wǒ' }, { sign: 'uai', hanzi: '快', pinyin: 'kuài' }, { sign: 'ui', hanzi: '水', pinyin: 'shuǐ' }, { sign: 'uan', hanzi: '穿', pinyin: 'chuān' },
  { sign: 'un', hanzi: '春', pinyin: 'chūn' }, { sign: 'uang', hanzi: '床', pinyin: 'chuáng' }, { sign: 'ü', hanzi: '女', pinyin: 'nǚ' }, { sign: 'üe', hanzi: '学', pinyin: 'xué' },
  { sign: 'üan', hanzi: '远', pinyin: 'yuǎn' }, { sign: 'ün', hanzi: '云', pinyin: 'yún' }, { sign: 'er', hanzi: '二', pinyin: 'èr' },
]

export interface ToneQuestion {
  /** Caractère entendu et montré. */
  hanzi: string
  /** Pinyin attendu (avec le ton). */
  answer: string
  /** Les pinyin possibles de la même syllabe, bonne réponse comprise, dans l'ordre d'affichage. */
  choices: string[]
}

/** `n` questions « quel ton ? » : un caractère, les pinyin de sa syllabe aux autres tons. */
export function toneQuiz(n: number, rng: Rng = Math.random): ToneQuestion[] {
  const pool = TONE_SETS.flatMap((s) => s.chars.map((c) => ({ ...c, set: s })))
  return shuffle(pool, rng).slice(0, n).map((q) => ({
    hanzi: q.hanzi,
    answer: q.pinyin,
    choices: shuffle(q.set.chars.map((c) => c.pinyin), rng),
  }))
}
