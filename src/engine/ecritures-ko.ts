// Écritures du coréen : hangeul, romanisation révisée (RR) calculée à la prononciation, correction d'une réponse tapée.
// Choix de Léo (2027-01-01) : hangeul avec romanisation masquable ; la réponse est acceptée en hangeul ou en romanisation.
// Rien ici ne touche à l'écran : le moteur est testé à part (tests/ecritures-ko.test.ts).

import { shuffle, type Rng, type Verdict } from './quiz'

// ————— Jamo —————

const INITIALES = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const VOYELLES = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
// Finales : index 0 = aucune.
const FINALES = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']

const ROM_INIT: Record<string, string> = {
  ㄱ: 'g', ㄲ: 'kk', ㄴ: 'n', ㄷ: 'd', ㄸ: 'tt', ㄹ: 'r', ㅁ: 'm', ㅂ: 'b', ㅃ: 'pp', ㅅ: 's', ㅆ: 'ss', ㅇ: '', ㅈ: 'j', ㅉ: 'jj', ㅊ: 'ch', ㅋ: 'k', ㅌ: 't', ㅍ: 'p', ㅎ: 'h',
}
const ROM_FINAL: Record<string, string> = { ㄱ: 'k', ㄴ: 'n', ㄷ: 't', ㄹ: 'l', ㅁ: 'm', ㅂ: 'p', ㅇ: 'ng' }
const ROM_VOWEL: Record<string, string> = {
  ㅏ: 'a', ㅐ: 'ae', ㅑ: 'ya', ㅒ: 'yae', ㅓ: 'eo', ㅔ: 'e', ㅕ: 'yeo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'wae', ㅚ: 'oe', ㅛ: 'yo', ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'eu', ㅢ: 'ui', ㅣ: 'i',
}

/** Les 14 consonnes simples et les 5 doubles, avec leur romanisation (tableau d'apprentissage). */
export const CONSONANTES: readonly [string, string][] = [
  ['ㄱ', 'g / k'], ['ㄴ', 'n'], ['ㄷ', 'd / t'], ['ㄹ', 'r / l'], ['ㅁ', 'm'], ['ㅂ', 'b / p'], ['ㅅ', 's'], ['ㅇ', '— / ng'], ['ㅈ', 'j'], ['ㅊ', 'ch'], ['ㅋ', 'k'], ['ㅌ', 't'], ['ㅍ', 'p'], ['ㅎ', 'h'],
]
export const CONSONANTES_DOUBLES: readonly [string, string][] = [['ㄲ', 'kk'], ['ㄸ', 'tt'], ['ㅃ', 'pp'], ['ㅆ', 'ss'], ['ㅉ', 'jj']]
/** Les 10 voyelles simples puis les 11 composées. */
export const VOYELLES_SIMPLES: readonly [string, string][] = [['ㅏ', 'a'], ['ㅑ', 'ya'], ['ㅓ', 'eo'], ['ㅕ', 'yeo'], ['ㅗ', 'o'], ['ㅛ', 'yo'], ['ㅜ', 'u'], ['ㅠ', 'yu'], ['ㅡ', 'eu'], ['ㅣ', 'i']]
export const VOYELLES_COMPOSEES: readonly [string, string][] = [['ㅐ', 'ae'], ['ㅒ', 'yae'], ['ㅔ', 'e'], ['ㅖ', 'ye'], ['ㅘ', 'wa'], ['ㅙ', 'wae'], ['ㅚ', 'oe'], ['ㅝ', 'wo'], ['ㅞ', 'we'], ['ㅟ', 'wi'], ['ㅢ', 'ui']]

// ————— Décomposition et prononciation —————

interface Syl { i: string; v: string; f: string }

const estSyllabe = (c: string) => { const n = c.charCodeAt(0); return n >= 0xac00 && n <= 0xd7a3 }

/** Vrai si le texte contient du hangeul (syllabes ou jamo). */
export function isKorean(s: string): boolean {
  return /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(s)
}

/** Découpe une syllabe en initiale, voyelle et finale (null hors hangeul). */
function decompose(c: string): Syl | null {
  if (!estSyllabe(c)) return null
  const n = c.charCodeAt(0) - 0xac00
  return { i: INITIALES[Math.floor(n / 588)], v: VOYELLES[Math.floor((n % 588) / 28)], f: FINALES[n % 28] }
}

/** Finale simple et consonne reportée sur la syllabe suivante (liaison) pour une finale composée. */
const SCINDE: Record<string, [string, string]> = {
  ㄳ: ['ㄱ', 'ㅅ'], ㄵ: ['ㄴ', 'ㅈ'], ㄶ: ['ㄴ', 'ㅎ'], ㄺ: ['ㄹ', 'ㄱ'], ㄻ: ['ㄹ', 'ㅁ'], ㄼ: ['ㄹ', 'ㅂ'], ㄽ: ['ㄹ', 'ㅅ'], ㄾ: ['ㄹ', 'ㅌ'], ㄿ: ['ㄹ', 'ㅍ'], ㅀ: ['ㄹ', 'ㅎ'], ㅄ: ['ㅂ', 'ㅅ'],
}
/** Finale prononcée devant une consonne ou en fin de mot. */
const REPRESENTANT: Record<string, string> = {
  ㄱ: 'ㄱ', ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄴ: 'ㄴ', ㄷ: 'ㄷ', ㅅ: 'ㄷ', ㅆ: 'ㄷ', ㅈ: 'ㄷ', ㅊ: 'ㄷ', ㅌ: 'ㄷ', ㅎ: 'ㄷ', ㄹ: 'ㄹ', ㅁ: 'ㅁ', ㅂ: 'ㅂ', ㅍ: 'ㅂ', ㅇ: 'ㅇ',
}
const ASPIRE: Record<string, string> = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ', ㅈ: 'ㅊ' }

/** Prononciation d'un mot (sans espace) : liste de syllabes dont initiales et finales sont ajustées (liaison, nasalisation, ㄹ, ㅎ, palatalisation). */
function prononcer(mot: string): (Syl | string)[] {
  const out: (Syl | string)[] = [...mot].map((c) => decompose(c) ?? c)
  for (let k = 0; k < out.length; k++) {
    const a = out[k]
    if (typeof a === 'string') continue
    const b = out[k + 1]
    const bs = typeof b === 'object' ? b : undefined
    if (!a.f) continue
    // ㅎ final (ㅎ, ㄶ, ㅀ) : disparaît devant une voyelle, aspire ㄱ ㄷ ㅈ, sinon sonne comme une finale simple.
    let f = a.f
    let report = ''
    if (SCINDE[f]) {
      const [gauche, droite] = SCINDE[f]
      if (bs && bs.i === 'ㅇ') { f = gauche; report = droite } else f = f === 'ㄶ' || f === 'ㅀ' ? f : gauche
    }
    if (bs) {
      if (f === 'ㅎ' || f === 'ㄶ' || f === 'ㅀ') {
        const base = f === 'ㅎ' ? '' : f === 'ㄶ' ? 'ㄴ' : 'ㄹ'
        if (bs.i === 'ㅇ') { a.f = base; continue }
        if (ASPIRE[bs.i]) { bs.i = ASPIRE[bs.i]; a.f = base; continue }
        f = base || 'ㄷ'
      }
      if (bs.i === 'ㅎ' && ASPIRE[REPRESENTANT[f] ?? f]) { bs.i = ASPIRE[REPRESENTANT[f] ?? f]; a.f = ''; continue }
      if (bs.i === 'ㅇ') {
        // Liaison : la finale passe sur la syllabe suivante (ㅇ et ㅎ restent à part ; ㅆ et ㅅ gardent leur son).
        if (bs.v === 'ㅣ' && (f === 'ㄷ' || f === 'ㅌ') && !report) { bs.i = f === 'ㄷ' ? 'ㅈ' : 'ㅊ'; a.f = ''; continue }
        if (report === 'ㅎ') report = ''
        if (report) { bs.i = report; a.f = f; continue }
        if (f !== 'ㅇ') { bs.i = f; a.f = ''; continue }
        a.f = 'ㅇ'; continue
      }
    }
    f = REPRESENTANT[f] ?? f
    if (bs && (bs.i === 'ㄴ' || bs.i === 'ㅁ') && (f === 'ㄱ' || f === 'ㄷ' || f === 'ㅂ')) f = f === 'ㄱ' ? 'ㅇ' : f === 'ㄷ' ? 'ㄴ' : 'ㅁ'
    if (bs && bs.i === 'ㄹ') {
      if (f === 'ㄴ') { bs.i = 'ㄹ'; f = 'ㄹ' } // 신라 → silla
      else if (f === 'ㅁ' || f === 'ㅇ') bs.i = 'ㄴ' // 종류 → jongnyu
      else if (f === 'ㄱ' || f === 'ㅂ') { bs.i = 'ㄴ'; f = f === 'ㄱ' ? 'ㅇ' : 'ㅁ' } // 독립 → dongnip
    } else if (bs && f === 'ㄹ' && bs.i === 'ㄴ') bs.i = 'ㄹ' // 설날 → seollal
    a.f = f
  }
  return out
}

/** Romanisation révisée d'un texte coréen (prononciation), mot par mot ; les espaces séparent les mots. */
export function romanize(text: string): string {
  const mots = text.normalize('NFC').split(/(\s+)/)
  return mots.map((m) => {
    if (!m.trim()) return m
    let precedent = ''
    return prononcer(m).map((s) => {
      if (typeof s === 'string') { precedent = ''; return s }
      // ㄹ après une finale ㄹ se double : « ll » (설날 → seollal).
      const init = s.i === 'ㄹ' && precedent === 'ㄹ' ? 'l' : (ROM_INIT[s.i] ?? '')
      precedent = s.f
      return init + (ROM_VOWEL[s.v] ?? '') + (s.f ? (ROM_FINAL[s.f] ?? '') : '')
    }).join('')
  }).join('')
}

// ————— Correction —————

/** Forme de comparaison du hangeul : NFC, sans espaces ni ponctuation (l'espacement est une difficulté à part). */
export function normalizeKo(s: string): string {
  return s.normalize('NFC').toLowerCase().replace(/[\s.,!?;:…~·「」『』（）()[\]"'’、。！？-]/g, '')
}

/** Forme de comparaison d'une romanisation tapée : minuscules, sans accents, espaces, tirets ni apostrophes. */
export function normalizeRom(s: string): string {
  return s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, '')
}

/** Réponses acceptées : le hangeul. La romanisation se calcule à la correction. */
export function acceptedKo(text: string): string[] {
  return [text]
}

/**
 * Correction d'une réponse en coréen. « juste » : même hangeul (espaces ignorés) ou même romanisation ;
 * « presque » : romanisation qui ne confond que eo/o, eu/u ou ae/e (voyelles que l'oreille débutante mélange).
 */
export function gradeKo(input: string, accepted: string[]): Verdict {
  const typed = input.normalize('NFC').trim()
  if (!typed) return 'faux'
  const exact = accepted.map(normalizeKo)
  if (isKorean(typed)) return exact.includes(normalizeKo(typed)) ? 'juste' : 'faux'
  const rom = normalizeRom(typed)
  if (!rom) return 'faux'
  const roms = accepted.map((a) => normalizeRom(romanize(a)))
  if (roms.includes(rom)) return 'juste'
  const loose = (x: string) => x.replace(/eo/g, 'o').replace(/eu/g, 'u').replace(/ae/g, 'e').replace(/(.)\1/g, '$1')
  if (roms.some((r) => loose(r) === loose(rom))) return 'presque'
  return 'faux'
}

// ————— Entraînement au hangeul —————

export interface HangeulQuestion {
  /** Signe ou syllabe montré. */
  signe: string
  /** Romanisation attendue. */
  answer: string
  /** Quatre romanisations, la bonne réponse comprise, dans l'ordre d'affichage. */
  choices: string[]
}

export type Serie = 'lettres' | 'syllabes'

/** Base d'entraînement : lettres (consonnes simples, voyelles simples) ou syllabes (consonne + voyelle). */
export function hangeulPool(s: Serie): [string, string][] {
  if (s === 'lettres') {
    const lettres = [...CONSONANTES, ...CONSONANTES_DOUBLES, ...VOYELLES_SIMPLES, ...VOYELLES_COMPOSEES]
    return lettres.map(([k, r]) => [k, r] as [string, string]).filter(([k]) => k !== 'ㅇ')
  }
  const out: [string, string][] = []
  const cons = 'ㄱㄴㄷㄹㅁㅂㅅㅈㅊㅋㅌㅍㅎ'
  const voy = 'ㅏㅓㅗㅜㅡㅣㅐㅔ'
  for (const c of cons) for (const v of voy) {
    const syl = String.fromCharCode(0xac00 + INITIALES.indexOf(c) * 588 + VOYELLES.indexOf(v) * 28)
    out.push([syl, romanize(syl)])
  }
  return out
}

/** `n` questions « quelle romanisation ? » sans doublon, avec trois mauvais choix différents. */
export function hangeulQuiz(s: Serie, n: number, rng: Rng = Math.random): HangeulQuestion[] {
  const pool = hangeulPool(s)
  return shuffle(pool, rng).slice(0, n).map(([signe, answer]) => {
    const others = [...new Set(shuffle(pool, rng).map(([, r]) => r).filter((r) => r !== answer))].slice(0, 3)
    return { signe, answer, choices: shuffle([answer, ...others], rng) }
  })
}
